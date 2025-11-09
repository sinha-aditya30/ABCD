"""
Enhanced test script demonstrating all features including alerts and advanced inventory management.
"""

import requests
import json
from datetime import datetime
import time

# Backend URL
BASE_URL = "http://localhost:5000"


def check_health():
    """Check system health including services status"""
    response = requests.get(f"{BASE_URL}/api/health")
    return response.json()


def get_inventory():
    """Get all inventory items"""
    response = requests.get(f"{BASE_URL}/api/inventory")
    return response.json()


def add_item(name, sku, quantity, reorder_threshold, reorder_quantity=50):
    """Add or update an inventory item"""
    payload = {
        "name": name,
        "sku": sku,
        "qty": quantity,
        "min": reorder_threshold,
        "reorderQty": reorder_quantity
    }
    response = requests.post(f"{BASE_URL}/api/add", json=payload)
    return response.json()


def update_item(sku, name=None, quantity=None, reorder_threshold=None, reorder_quantity=None):
    """Update an existing inventory item"""
    payload = {}
    if name:
        payload["name"] = name
    if quantity is not None:
        payload["quantity"] = quantity
    if reorder_threshold is not None:
        payload["reorderThreshold"] = reorder_threshold
    if reorder_quantity is not None:
        payload["reorderQuantity"] = reorder_quantity
    
    response = requests.put(f"{BASE_URL}/api/inventory/{sku}", json=payload)
    return response.json()


def delete_item(sku):
    """Delete an inventory item"""
    response = requests.delete(f"{BASE_URL}/api/inventory/{sku}")
    return response.json()


def get_orders(status=None):
    """Get purchase orders, optionally filtered by status"""
    url = f"{BASE_URL}/api/orders"
    if status:
        url += f"?status={status}"
    response = requests.get(url)
    return response.json()


def create_order(sku, quantity, supplier="Default Supplier", reason="manual"):
    """Create a purchase order"""
    payload = {
        "sku": sku,
        "quantity": quantity,
        "supplier": supplier,
        "reason": reason
    }
    response = requests.post(f"{BASE_URL}/api/orders", json=payload)
    return response.json()


def approve_order(order_id):
    """Approve a purchase order"""
    response = requests.put(f"{BASE_URL}/api/orders/{order_id}/approve")
    return response.json()


def reject_order(order_id):
    """Reject a purchase order"""
    response = requests.put(f"{BASE_URL}/api/orders/{order_id}/reject")
    return response.json()


def deliver_order(order_id):
    """Mark order as delivered and update inventory"""
    response = requests.put(f"{BASE_URL}/api/orders/{order_id}/deliver")
    return response.json()


def get_alerts(status=None, severity=None, alert_type=None, limit=20):
    """Get alerts with optional filters"""
    params = []
    if status:
        params.append(f"status={status}")
    if severity:
        params.append(f"severity={severity}")
    if alert_type:
        params.append(f"type={alert_type}")
    params.append(f"limit={limit}")
    
    url = f"{BASE_URL}/api/alerts?" + "&".join(params)
    response = requests.get(url)
    return response.json()


def create_alert(alert_type, severity, message, sku=None, metadata=None):
    """Create a new alert"""
    payload = {
        "type": alert_type,
        "severity": severity,
        "message": message
    }
    if sku:
        payload["sku"] = sku
    if metadata:
        payload["metadata"] = metadata
    
    response = requests.post(f"{BASE_URL}/api/alerts", json=payload)
    return response.json()


def acknowledge_alert(alert_id, acknowledged_by="test-user"):
    """Acknowledge an alert"""
    payload = {"acknowledgedBy": acknowledged_by}
    response = requests.put(f"{BASE_URL}/api/alerts/{alert_id}/acknowledge", json=payload)
    return response.json()


def resolve_alert(alert_id):
    """Resolve an alert"""
    response = requests.put(f"{BASE_URL}/api/alerts/{alert_id}/resolve")
    return response.json()


# ============================================================================
# Test Scenarios
# ============================================================================

def test_inventory_crud():
    """Test complete CRUD operations on inventory"""
    print("\n" + "="*60)
    print("TEST: Inventory CRUD Operations")
    print("="*60)
    
    # Create
    print("\n1. Adding new item...")
    result = add_item("Test Widget", "TEST001", 100, 20, 50)
    print(f"   ✓ Item added: {result['item']['name']}")
    
    # Read
    print("\n2. Reading item...")
    inventory = get_inventory()
    test_item = next((item for item in inventory['items'] if item['sku'] == 'TEST001'), None)
    print(f"   ✓ Current quantity: {test_item['quantity']}")
    
    # Update
    print("\n3. Updating item...")
    result = update_item("TEST001", quantity=75, reorder_threshold=15)
    print(f"   ✓ Updated quantity: {result['item']['quantity']}")
    print(f"   ✓ Updated threshold: {result['item']['reorderThreshold']}")
    
    # Delete
    print("\n4. Deleting item...")
    result = delete_item("TEST001")
    print(f"   ✓ Item deleted: {result['item']['sku']}")


def test_purchase_order_workflow():
    """Test complete purchase order workflow"""
    print("\n" + "="*60)
    print("TEST: Purchase Order Workflow")
    print("="*60)
    
    # Create order
    print("\n1. Creating purchase order...")
    order = create_order("BW100", 100, "Acme Supplier", "test-order")
    order_id = order['order']['id']
    print(f"   ✓ Order created: {order_id[:8]}...")
    print(f"   Status: {order['order']['status']}")
    
    # Approve order
    print("\n2. Approving order...")
    time.sleep(1)  # Brief delay
    result = approve_order(order_id)
    print(f"   ✓ Order approved")
    print(f"   Status: {result['order']['status']}")
    
    # Mark as delivered
    print("\n3. Marking order as delivered...")
    time.sleep(1)
    result = deliver_order(order_id)
    print(f"   ✓ Order delivered")
    print(f"   Status: {result['order']['status']}")
    print(f"   Inventory updated: {result.get('inventoryUpdated', False)}")


def test_alert_system():
    """Test alert creation and management"""
    print("\n" + "="*60)
    print("TEST: Alert System")
    print("="*60)
    
    # Create different types of alerts
    print("\n1. Creating test alerts...")
    
    # Critical alert
    alert1 = create_alert(
        "theft",
        "critical",
        "Possible theft detected: Item removed without transaction",
        sku="EN201",
        metadata={"camera": "cam-3", "timestamp": datetime.utcnow().isoformat()}
    )
    print(f"   ✓ Critical alert created: {alert1['alert']['id'][:8]}...")
    
    # High severity alert
    alert2 = create_alert(
        "anomaly",
        "high",
        "Unusual stock depletion rate detected",
        sku="SN302",
        metadata={"rate": "15 units/hour", "expected": "5 units/hour"}
    )
    print(f"   ✓ High severity alert created: {alert2['alert']['id'][:8]}...")
    
    # Medium severity alert
    alert3 = create_alert(
        "system",
        "medium",
        "Camera calibration drift detected",
        metadata={"camera": "cam-1", "drift": "2.3%"}
    )
    print(f"   ✓ Medium severity alert created: {alert3['alert']['id'][:8]}...")
    
    # Acknowledge first alert
    print("\n2. Acknowledging critical alert...")
    time.sleep(1)
    result = acknowledge_alert(alert1['alert']['id'])
    print(f"   ✓ Alert acknowledged by: {result['alert']['acknowledgedBy']}")
    
    # Resolve second alert
    print("\n3. Resolving high severity alert...")
    time.sleep(1)
    result = resolve_alert(alert2['alert']['id'])
    print(f"   ✓ Alert resolved")
    
    # Get alert statistics
    print("\n4. Alert statistics:")
    all_alerts = get_alerts()
    pending = get_alerts(status="pending")
    critical = get_alerts(severity="critical")
    print(f"   Total alerts: {len(all_alerts['alerts'])}")
    print(f"   Pending: {len(pending['alerts'])}")
    print(f"   Critical: {len(critical['alerts'])}")


def test_low_stock_workflow():
    """Test low stock detection and auto-reorder"""
    print("\n" + "="*60)
    print("TEST: Low Stock Detection & Auto-Reorder")
    print("="*60)
    
    print("\n1. Checking current low stock items...")
    response = requests.get(f"{BASE_URL}/api/inventory/low")
    low_stock = response.json()
    print(f"   ✓ Found {len(low_stock['items'])} low stock items")
    
    if low_stock['items']:
        for item in low_stock['items'][:3]:
            print(f"     - {item['name']}: {item['quantity']} units (threshold: {item['reorderThreshold']})")
            
            # Trigger reorder
            print(f"\n2. Triggering reorder for {item['sku']}...")
            response = requests.post(f"{BASE_URL}/api/inventory/{item['sku']}/reorder")
            if response.ok:
                result = response.json()
                if result.get('ok'):
                    print(f"   ✓ Purchase order created")
                    print(f"     Suggested quantity: {result['suggestion']['suggested']}")


def test_system_health():
    """Test system health monitoring"""
    print("\n" + "="*60)
    print("TEST: System Health Monitoring")
    print("="*60)
    
    print("\n1. Checking system health...")
    health = check_health()
    
    print(f"   Status: {health['status']}")
    print(f"   Timestamp: {health['ts']}")
    
    print("\n2. Service status:")
    for service, status in health['services'].items():
        icon = "✓" if status else "✗"
        print(f"   {icon} {service}: {'Active' if status else 'Offline'}")
    
    print("\n3. Alert statistics:")
    print(f"   Pending alerts: {health['stats']['pendingAlerts']}")
    print(f"   Critical alerts: {health['stats']['criticalAlerts']}")


def main():
    """Run all tests"""
    print("\n" + "="*60)
    print("AIMS Backend - Comprehensive Feature Tests")
    print("="*60)
    
    # Check if backend is running
    try:
        health = check_health()
        print(f"\n✓ Backend is running: {health['status']}")
    except requests.exceptions.ConnectionError:
        print("\n✗ ERROR: Backend is not running!")
        print("  Please start the backend first:")
        print("  cd backend && python app.py")
        return
    
    # Run all tests
    try:
        test_system_health()
        test_inventory_crud()
        test_purchase_order_workflow()
        test_alert_system()
        test_low_stock_workflow()
        
        print("\n" + "="*60)
        print("✓ All tests completed successfully!")
        print("="*60)
        print("\nNow check the dashboard at: http://localhost:5173/dashboard")
        print("You should see:")
        print("  • Updated inventory items")
        print("  • New purchase orders (pending, approved, delivered)")
        print("  • Various alerts (critical, high, medium severity)")
        print("  • System health indicators")
        print("="*60 + "\n")
        
    except Exception as e:
        print(f"\n✗ Error running tests: {e}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()
