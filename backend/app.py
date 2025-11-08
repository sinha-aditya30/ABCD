from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import os
from pathlib import Path

from core.inventory import InventoryManager
from core.detection import DetectionProcessor
from core.orders import OrderManager
from core.audit import AuditManager

app = Flask(__name__)
CORS(app)

# Initialize managers
inventory_manager = InventoryManager()
detection_processor = DetectionProcessor(inventory_manager)
order_manager = OrderManager()
audit_manager = AuditManager()


@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'ok': True, 'ts': datetime.utcnow().isoformat(), 'status': 'running'})


@app.route('/api/detection', methods=['POST'])
def process_detection():
    """
    Ingest a detection event (simulated).
    Body: { sku, count, source, timestamp }
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({'ok': False, 'error': 'No data provided'}), 400
        
        result = detection_processor.process_detection(data)
        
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
        orders = order_manager.list()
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


@app.route('/api/add', methods=['POST'])
def add_item():
    """
    Add or update an inventory item manually.
    Body: {"name": "New Item", "sku": "NEW001", "qty": 50, "min": 10}
    """
    data = request.get_json()
    name = data.get('name')
    sku = data.get('sku')
    qty = data.get('qty')
    min_threshold = data.get('min')
    
    if not all([name, sku, qty is not None, min_threshold is not None]):
        return jsonify({'error': 'Missing required fields'}), 400
    
    inventory_manager.add_or_update_item(
        sku=sku,
        name=name,
        quantity=qty,
        reorder_threshold=min_threshold
    )
    
    items = inventory_manager.list_items()
    return jsonify(items)


@app.route('/api/reset', methods=['DELETE'])
def reset_inventory():
    """Reset inventory to default demo state"""
    inventory_manager.reset_to_default()
    items = inventory_manager.list_items()
    return jsonify({'message': 'Inventory reset to default', 'inventory': items})


if __name__ == '__main__':
    # Initialize default data on startup
    inventory_manager.initialize_default_data()
    
    port = int(os.environ.get('PORT', 5000))
    print(f'AIMS Flask Backend running on http://localhost:{port}')
    app.run(host='0.0.0.0', port=port, debug=True)
