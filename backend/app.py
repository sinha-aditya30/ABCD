from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import os
from pathlib import Path

from core.inventory import InventoryManager
from core.detection import DetectionProcessor
from core.orders import OrderManager
from core.audit import AuditManager
from core.alerts import AlertManager

app = Flask(__name__)
CORS(app)

# Initialize managers
inventory_manager = InventoryManager()
detection_processor = DetectionProcessor(inventory_manager)
order_manager = OrderManager()
audit_manager = AuditManager()
alert_manager = AlertManager()


@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint with system status"""
    return jsonify({
        'ok': True,
        'ts': datetime.utcnow().isoformat(),
        'status': 'running',
        'services': {
            'visionCore': True,  # Simulated - would check actual service
            'analyticsEngine': True,  # Simulated
            'backend': True
        },
        'stats': {
            'pendingAlerts': alert_manager.get_pending_count(),
            'criticalAlerts': alert_manager.get_critical_count()
        }
    })


@app.route('/api/detection', methods=['POST'])
def process_detection():
    """
    Ingest a detection event from AI vision system (YOLOv5/TensorFlow).
    
    Body: { 
        sku: str, 
        count: int, 
        source: str,
        confidence: float (0.0-1.0),
        timestamp: str (ISO format),
        bbox: dict (optional),
        category: str (optional),
        name: str (optional)
    }
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({'ok': False, 'error': 'No data provided'}), 400
        
        result = detection_processor.process_detection(data)
        
        # If detection was rejected due to low confidence
        if result.get('action') == 'rejected':
            return jsonify({
                'ok': False,
                'rejected': True,
                'reason': result.get('reason'),
                'detection': result.get('detection')
            }), 200
        
        # Record audit event
        try:
            audit_manager.record({
                'type': 'detection',
                'payload': data,
                'result': result
            })
        except Exception as e:
            pass  # Don't fail on audit errors
        
        # Check if item is below threshold and create auto-reorder
        item = result.get('item')
        if item and item.get('quantity', 0) <= item.get('reorderThreshold', 0):
            try:
                # Create stockout alert
                alert_manager.create(
                    alert_type='stockout',
                    severity='high',
                    message=f"Low stock detected for {item.get('name', item['sku'])}",
                    sku=item['sku'],
                    metadata={'quantity': item.get('quantity'), 'threshold': item.get('reorderThreshold')}
                )
                
                auto_order = order_manager.create(
                    sku=item['sku'],
                    quantity=item.get('reorderQuantity', 10),
                    reason='auto-reorder: low stock'
                )
                # Record order creation in audit
                try:
                    audit_manager.record({
                        'type': 'order.created',
                        'payload': {'order': auto_order}
                    })
                except Exception as e:
                    pass
                
                return jsonify({'ok': True, 'result': result, 'autoOrder': auto_order})
            except Exception as e:
                pass  # Ignore ordering errors
        
        return jsonify({'ok': True, 'result': result})
    
    except Exception as e:
        return jsonify({'ok': False, 'error': str(e)}), 400


@app.route('/api/detection/batch', methods=['POST'])
def process_detection_batch():
    """
    Process multiple detections at once for efficient batch processing.
    
    Body: [
        { sku, count, source, confidence, ... },
        { sku, count, source, confidence, ... }
    ]
    """
    try:
        data = request.get_json()
        if not isinstance(data, list):
            return jsonify({'ok': False, 'error': 'Payload must be an array'}), 400
        
        result = detection_processor.process_batch(data)
        
        # Record audit event
        try:
            audit_manager.record({
                'type': 'detection.batch',
                'payload': {'count': len(data)},
                'result': result
            })
        except Exception as e:
            pass
        
        return jsonify({'ok': True, 'result': result})
    
    except Exception as e:
        return jsonify({'ok': False, 'error': str(e)}), 400


@app.route('/api/detection/stats', methods=['GET'])
def get_detection_stats():
    """Get detection model statistics and performance metrics."""
    stats = detection_processor.get_stats()
    return jsonify({'ok': True, 'stats': stats})


@app.route('/api/detection/history', methods=['GET'])
def get_detection_history():
    """Get recent detection history."""
    limit = request.args.get('limit', 50, type=int)
    history = detection_processor.get_detection_history(limit)
    return jsonify({'ok': True, 'history': history})


@app.route('/api/detection/threshold', methods=['PUT'])
def update_confidence_threshold():
    """
    Update the minimum confidence threshold for detections.
    
    Body: { threshold: float (0.0-1.0) }
    """
    try:
        data = request.get_json()
        threshold = data.get('threshold')
        
        if threshold is None:
            return jsonify({'ok': False, 'error': 'threshold is required'}), 400
        
        detection_processor.set_confidence_threshold(float(threshold))
        
        return jsonify({
            'ok': True,
            'threshold': threshold,
            'message': 'Confidence threshold updated'
        })
    
    except ValueError as e:
        return jsonify({'ok': False, 'error': str(e)}), 400
    except Exception as e:
        return jsonify({'ok': False, 'error': str(e)}), 400


@app.route('/api/inventory', methods=['GET'])
def get_inventory():
    """Get full inventory"""
    items = inventory_manager.list_items()
    return jsonify({'ok': True, 'items': items})


@app.route('/api/inventory/low', methods=['GET'])
def get_low_stock():
    """Get low stock items"""
    items = inventory_manager.low_stock_items()
    return jsonify({'ok': True, 'items': items})


@app.route('/api/inventory/<sku>/reorder', methods=['POST'])
def trigger_reorder(sku):
    """Trigger reorder suggestion for SKU"""
    suggestion = inventory_manager.suggest_reorder(sku)
    if not suggestion:
        return jsonify({'ok': False, 'message': 'not needed'})
    
    # Create and persist an order
    order = order_manager.create(
        sku=suggestion['sku'],
        quantity=suggestion['suggested'],
        reason='manual-reorder'
    )
    
    try:
        audit_manager.record({'type': 'order.created', 'order': order})
    except Exception as e:
        pass
    
    return jsonify({'ok': True, 'suggestion': suggestion, 'order': order})


@app.route('/api/orders', methods=['GET', 'POST'])
def handle_orders():
    """Get all orders or create a new order"""
    if request.method == 'GET':
        status_filter = request.args.get('status')
        orders = order_manager.list(status=status_filter)
        return jsonify({'ok': True, 'orders': orders})
    
    elif request.method == 'POST':
        data = request.get_json() or {}
        sku = data.get('sku')
        quantity = data.get('quantity')
        supplier = data.get('supplier')
        reason = data.get('reason')
        
        if not sku or not quantity:
            return jsonify({'ok': False, 'error': 'sku and quantity required'}), 400
        
        order = order_manager.create(
            sku=sku,
            quantity=quantity,
            supplier=supplier,
            reason=reason
        )
        
        try:
            audit_manager.record({'type': 'order.created', 'order': order})
        except Exception as e:
            pass
        
        return jsonify({'ok': True, 'order': order})


@app.route('/api/orders/<order_id>', methods=['GET'])
def get_order(order_id):
    """Get a specific order by ID"""
    order = order_manager.get(order_id)
    if not order:
        return jsonify({'ok': False, 'error': 'Order not found'}), 404
    return jsonify({'ok': True, 'order': order})


@app.route('/api/orders/<order_id>/approve', methods=['PUT'])
def approve_order(order_id):
    """Approve a purchase order"""
    order = order_manager.update_status(order_id, 'approved')
    if not order:
        return jsonify({'ok': False, 'error': 'Order not found'}), 404
    
    try:
        audit_manager.record({
            'type': 'order.approved',
            'payload': {'orderId': order_id}
        })
    except Exception as e:
        pass
    
    return jsonify({'ok': True, 'order': order})


@app.route('/api/orders/<order_id>/reject', methods=['PUT'])
def reject_order(order_id):
    """Reject a purchase order"""
    order = order_manager.update_status(order_id, 'rejected')
    if not order:
        return jsonify({'ok': False, 'error': 'Order not found'}), 404
    
    try:
        audit_manager.record({
            'type': 'order.rejected',
            'payload': {'orderId': order_id}
        })
    except Exception as e:
        pass
    
    return jsonify({'ok': True, 'order': order})


@app.route('/api/orders/<order_id>/deliver', methods=['PUT'])
def deliver_order(order_id):
    """Mark order as delivered and update inventory"""
    order = order_manager.get(order_id)
    if not order:
        return jsonify({'ok': False, 'error': 'Order not found'}), 404
    
    # Update inventory quantity
    sku = order.get('sku')
    quantity = order.get('quantity')
    
    if sku and quantity:
        item = inventory_manager.get_item(sku)
        if item:
            inventory_manager.adjust_quantity(sku, quantity)
    
    # Update order status
    order = order_manager.update_status(order_id, 'delivered')
    
    try:
        audit_manager.record({
            'type': 'order.delivered',
            'payload': {'orderId': order_id, 'sku': sku, 'quantity': quantity}
        })
    except Exception as e:
        pass
    
    return jsonify({'ok': True, 'order': order, 'inventoryUpdated': True})


@app.route('/api/audit', methods=['GET'])
def get_audit():
    """Get audit events"""
    limit = request.args.get('limit', 200, type=int)
    events = audit_manager.list(limit)
    return jsonify({'ok': True, 'events': events})


# Additional endpoints compatible with the simpler Express server (server.js)
@app.route('/api/update', methods=['POST'])
def update_inventory():
    """
    Upsert inventory based on AI detections.
    Body: [{"sku": "BW100", "detectedQty": 12, "confidence": 0.93}, ...]
    """
    detections = request.get_json()
    if not isinstance(detections, list):
        return jsonify({'error': 'Payload must be an array'}), 400
    
    for detection in detections:
        sku = detection.get('sku')
        detected_qty = detection.get('detectedQty')
        confidence = detection.get('confidence')
        
        if sku and detected_qty is not None:
            inventory_manager.set_quantity(sku, detected_qty)
    
    items = inventory_manager.list_items()
    return jsonify(items)


@app.route('/api/inventory/<sku>', methods=['GET', 'PUT', 'DELETE'])
def manage_inventory_item(sku):
    """
    Get, update, or delete a specific inventory item.
    PUT Body: {"name": "...", "quantity": 50, "reorderThreshold": 10, "reorderQuantity": 50}
    """
    if request.method == 'GET':
        item = inventory_manager.get_item(sku)
        if not item:
            return jsonify({'ok': False, 'error': 'Item not found'}), 404
        return jsonify({'ok': True, 'item': item})
    
    elif request.method == 'PUT':
        data = request.get_json()
        if not data:
            return jsonify({'ok': False, 'error': 'No data provided'}), 400
        
        item = inventory_manager.get_item(sku)
        if not item:
            return jsonify({'ok': False, 'error': 'Item not found'}), 404
        
        # Update item with provided fields
        name = data.get('name', item['name'])
        quantity = data.get('quantity', item['quantity'])
        reorder_threshold = data.get('reorderThreshold', item['reorderThreshold'])
        reorder_quantity = data.get('reorderQuantity', item.get('reorderQuantity', 50))
        
        updated_item = inventory_manager.add_or_update_item(
            sku=sku,
            name=name,
            quantity=quantity,
            reorder_threshold=reorder_threshold,
            reorder_quantity=reorder_quantity
        )
        
        try:
            audit_manager.record({
                'type': 'inventory.updated',
                'payload': {'sku': sku, 'updates': data}
            })
        except Exception as e:
            pass
        
        return jsonify({'ok': True, 'item': updated_item})
    
    elif request.method == 'DELETE':
        item = inventory_manager.delete_item(sku)
        if not item:
            return jsonify({'ok': False, 'error': 'Item not found'}), 404
        
        try:
            audit_manager.record({
                'type': 'inventory.deleted',
                'payload': {'sku': sku}
            })
        except Exception as e:
            pass
        
        return jsonify({'ok': True, 'message': 'Item deleted', 'item': item})


@app.route('/api/add', methods=['POST'])
def add_item():
    """
    Add or update an inventory item manually.
    Body: {"name": "New Item", "sku": "NEW001", "qty": 50, "min": 10, "reorderQty": 50}
    """
    data = request.get_json()
    name = data.get('name')
    sku = data.get('sku')
    qty = data.get('qty')
    min_threshold = data.get('min')
    reorder_qty = data.get('reorderQty', 50)
    
    if not all([name, sku, qty is not None, min_threshold is not None]):
        return jsonify({'error': 'Missing required fields'}), 400
    
    item = inventory_manager.add_or_update_item(
        sku=sku,
        name=name,
        quantity=qty,
        reorder_threshold=min_threshold,
        reorder_quantity=reorder_qty
    )
    
    try:
        audit_manager.record({
            'type': 'inventory.added',
            'payload': {'item': item}
        })
    except Exception as e:
        pass
    
    return jsonify({'ok': True, 'item': item})


@app.route('/api/reset', methods=['DELETE'])
def reset_inventory():
    """Reset inventory to default demo state"""
    inventory_manager.reset_to_default()
    items = inventory_manager.list_items()
    return jsonify({'message': 'Inventory reset to default', 'inventory': items})


@app.route('/api/alerts', methods=['GET', 'POST'])
def handle_alerts():
    """Get alerts or create a new alert"""
    if request.method == 'GET':
        status = request.args.get('status')
        severity = request.args.get('severity')
        alert_type = request.args.get('type')
        limit = request.args.get('limit', 100, type=int)
        
        alerts = alert_manager.list(
            status=status,
            severity=severity,
            alert_type=alert_type,
            limit=limit
        )
        return jsonify({'ok': True, 'alerts': alerts})
    
    elif request.method == 'POST':
        data = request.get_json() or {}
        alert_type = data.get('type')
        severity = data.get('severity', 'medium')
        message = data.get('message')
        sku = data.get('sku')
        metadata = data.get('metadata')
        
        if not all([alert_type, message]):
            return jsonify({'ok': False, 'error': 'type and message required'}), 400
        
        alert = alert_manager.create(
            alert_type=alert_type,
            severity=severity,
            message=message,
            sku=sku,
            metadata=metadata
        )
        
        return jsonify({'ok': True, 'alert': alert})


@app.route('/api/alerts/<alert_id>', methods=['GET'])
def get_alert(alert_id):
    """Get a specific alert by ID"""
    alert = alert_manager.get(alert_id)
    if not alert:
        return jsonify({'ok': False, 'error': 'Alert not found'}), 404
    return jsonify({'ok': True, 'alert': alert})


@app.route('/api/alerts/<alert_id>/acknowledge', methods=['PUT'])
def acknowledge_alert(alert_id):
    """Acknowledge an alert"""
    data = request.get_json() or {}
    acknowledged_by = data.get('acknowledgedBy', 'user')
    
    alert = alert_manager.acknowledge(alert_id, acknowledged_by)
    if not alert:
        return jsonify({'ok': False, 'error': 'Alert not found'}), 404
    
    try:
        audit_manager.record({
            'type': 'alert.acknowledged',
            'payload': {'alertId': alert_id, 'by': acknowledged_by}
        })
    except Exception as e:
        pass
    
    return jsonify({'ok': True, 'alert': alert})


@app.route('/api/alerts/<alert_id>/resolve', methods=['PUT'])
def resolve_alert(alert_id):
    """Mark alert as resolved"""
    alert = alert_manager.resolve(alert_id)
    if not alert:
        return jsonify({'ok': False, 'error': 'Alert not found'}), 404
    
    try:
        audit_manager.record({
            'type': 'alert.resolved',
            'payload': {'alertId': alert_id}
        })
    except Exception as e:
        pass
    
    return jsonify({'ok': True, 'alert': alert})


if __name__ == '__main__':
    # Initialize default data on startup
    inventory_manager.initialize_default_data()
    
    port = int(os.environ.get('PORT', 5000))
    print(f'AIMS Flask Backend running on http://localhost:{port}')
    app.run(host='0.0.0.0', port=port, debug=True)
