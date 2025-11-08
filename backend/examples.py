"""
Example Python script demonstrating how to interact with the Flask backend.
This shows common operations you might perform from an ML/AI pipeline.
"""

import requests
import json
from datetime import datetime

# Backend URL
BASE_URL = "http://localhost:5000"


def check_health():
    """Check if backend is running"""
    response = requests.get(f"{BASE_URL}/api/health")
    return response.json()


def get_inventory():
    """Get all inventory items"""
    response = requests.get(f"{BASE_URL}/api/inventory")
    return response.json()


def get_low_stock_items():
    """Get items that need reordering"""
    response = requests.get(f"{BASE_URL}/api/inventory/low")
    return response.json()


def process_detection(sku, count, source="ml-model"):
    """
    Process a detection event from ML model.
    This automatically creates a reorder if stock is low.
    """
    payload = {
        "sku": sku,
        "count": count,
        "source": source,
        "timestamp": datetime.utcnow().isoformat()
    }
    response = requests.post(f"{BASE_URL}/api/detection", json=payload)
    return response.json()


def batch_update_inventory(detections):
    """
    Batch update inventory from multiple detections.
    
    Args:
        detections: List of dicts with format:
                   [{"sku": "BW100", "detectedQty": 12, "confidence": 0.93}, ...]
    """
    response = requests.post(f"{BASE_URL}/api/update", json=detections)
    return response.json()


def add_item(name, sku, quantity, reorder_threshold):
    """Add a new item to inventory"""
    payload = {
        "name": name,
        "sku": sku,
        "qty": quantity,
        "min": reorder_threshold
    }
    response = requests.post(f"{BASE_URL}/api/add", json=payload)
    return response.json()


def create_order(sku, quantity, reason="manual"):
    """Create a purchase order"""
    payload = {
        "sku": sku,
        "quantity": quantity,
        "supplier": "Default Supplier",
        "reason": reason
    }
    response = requests.post(f"{BASE_URL}/api/orders", json=payload)
    return response.json()


def get_orders():
    """Get all orders"""
    response = requests.get(f"{BASE_URL}/api/orders")
    return response.json()


def get_audit_log(limit=50):
    """Get recent audit events"""
    response = requests.get(f"{BASE_URL}/api/audit?limit={limit}")
    return response.json()


# ============================================================================
# Example Usage Scenarios
# ============================================================================

def example_ml_pipeline():
    """
    Example: ML detection pipeline
    This simulates processing detections from a computer vision model
    """
    print("\n" + "="*60)
    print("EXAMPLE: ML Detection Pipeline")
    print("="*60)
    
    # Simulate ML model detecting items
    ml_detections = [
        {"sku": "BW100", "detectedQty": 15, "confidence": 0.94},
        {"sku": "EN201", "detectedQty": 2, "confidence": 0.89},  # Low stock!
        {"sku": "EN202", "detectedQty": 50, "confidence": 0.97}
    ]
    
    print("\n1. Sending ML detections to backend...")
    result = batch_update_inventory(ml_detections)
    print(f"   ✓ Updated {len(result)} items")
    
    # Check if any items need reordering
    print("\n2. Checking for low stock items...")
    low_stock = get_low_stock_items()
    if low_stock['items']:
        print(f"   ⚠ Found {len(low_stock['items'])} low stock items:")
        for item in low_stock['items']:
            print(f"     - {item['name']} ({item['sku']}): {item['quantity']} units")
    else:
        print("   ✓ No low stock items")


def example_realtime_detection():
    """
    Example: Real-time detection processing
    This simulates processing individual detections as they occur
    """
    print("\n" + "="*60)
    print("EXAMPLE: Real-time Detection Processing")
    print("="*60)
    
    # Simulate camera detecting an item being removed
    print("\n1. Item detected being removed from shelf...")
    result = process_detection("BW100", 8, source="camera-1")
    
    print(f"   Action: {result['result']['action']}")
    print(f"   Updated quantity: {result['result']['item']['quantity']}")
    
    # Check if auto-order was created
    if result.get('autoOrder'):
        order = result['autoOrder']
        print(f"\n   🔔 AUTO-ORDER CREATED!")
        print(f"   Order ID: {order['id']}")
        print(f"   Quantity: {order['quantity']}")
        print(f"   Reason: {order['reason']}")
    else:
        print("\n   ✓ Stock levels OK, no reorder needed")


def example_inventory_management():
    """
    Example: Manual inventory management
    """
    print("\n" + "="*60)
    print("EXAMPLE: Manual Inventory Management")
    print("="*60)
    
    # Add a new product
    print("\n1. Adding new product...")
    add_item(
        name="Ultra Widget Pro",
        sku="UWP500",
        quantity=100,
        reorder_threshold=15
    )
    print("   ✓ Product added")
    
    # Get current inventory
    print("\n2. Current inventory:")
    inventory = get_inventory()
    for item in inventory['items'][:5]:
        status = "🔴 LOW" if item['quantity'] <= item['reorderThreshold'] else "✓"
        print(f"   {status} {item['name']}: {item['quantity']} units")
    
    # Create manual order
    print("\n3. Creating manual purchase order...")
    order = create_order("UWP500", 50, reason="initial-stock")
    print(f"   ✓ Order created: {order['order']['id']}")


def example_audit_trail():
    """
    Example: Viewing audit trail
    """
    print("\n" + "="*60)
    print("EXAMPLE: Audit Trail")
    print("="*60)
    
    print("\nRecent system events:")
    audit = get_audit_log(10)
    for event in audit['events'][:5]:
        print(f"  [{event['ts']}] {event['type']}")


def main():
    """Run all examples"""
    print("\n" + "="*60)
    print("Flask Backend API - Usage Examples")
    print("="*60)
    
    # Check if backend is running
    try:
        health = check_health()
        print(f"\n✓ Backend is running: {health['status']}")
        print(f"  Timestamp: {health['ts']}")
    except requests.exceptions.ConnectionError:
        print("\n✗ ERROR: Backend is not running!")
        print("  Please start the backend first:")
        print("  cd backend && python app.py")
        return
    
    # Run examples
    try:
        example_ml_pipeline()
        example_realtime_detection()
        example_inventory_management()
        example_audit_trail()
        
        print("\n" + "="*60)
        print("✓ All examples completed successfully!")
        print("="*60 + "\n")
        
    except Exception as e:
        print(f"\n✗ Error running examples: {e}")


if __name__ == "__main__":
    main()
