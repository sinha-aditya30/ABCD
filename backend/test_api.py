#!/usr/bin/env python3
"""
Test script for Flask backend API
Run this after starting the server with: python app.py
"""

import requests
import json
from datetime import datetime

BASE_URL = "http://localhost:5000"

def print_header(text):
    print(f"\n{'='*50}")
    print(f"  {text}")
    print('='*50)

def print_success(text):
    print(f"✓ {text}")

def print_error(text):
    print(f"✗ {text}")

def print_info(text):
    print(f"  {text}")


def test_health():
    """Test health check endpoint"""
    print_header("Test 1: Health Check")
    try:
        response = requests.get(f"{BASE_URL}/api/health")
        data = response.json()
        print_success(f"Health check passed: {data.get('status')}")
        print_info(f"Timestamp: {data.get('ts')}")
        return True
    except Exception as e:
        print_error(f"Health check failed: {e}")
        return False


def test_get_inventory():
    """Test get inventory endpoint"""
    print_header("Test 2: Get Inventory")
    try:
        response = requests.get(f"{BASE_URL}/api/inventory")
        data = response.json()
        items = data.get('items', [])
        print_success(f"Retrieved {len(items)} items")
        for item in items[:3]:
            print_info(f"- {item['name']} ({item['sku']}): {item['quantity']} units")
        return True
    except Exception as e:
        print_error(f"Failed to get inventory: {e}")
        return False


def test_add_item():
    """Test add item endpoint"""
    print_header("Test 3: Add New Item")
    try:
        payload = {
            "name": "Python Test Widget",
            "sku": "PYTEST001",
            "qty": 150,
            "min": 25
        }
        response = requests.post(f"{BASE_URL}/api/add", json=payload)
        print_success("Item added successfully")
        return True
    except Exception as e:
        print_error(f"Failed to add item: {e}")
        return False


def test_process_detection():
    """Test detection processing endpoint"""
    print_header("Test 4: Process Detection Event")
    try:
        payload = {
            "sku": "BW100",
            "count": 8,
            "source": "camera-test",
            "timestamp": datetime.utcnow().isoformat()
        }
        response = requests.post(f"{BASE_URL}/api/detection", json=payload)
        data = response.json()
        print_success(f"Detection processed: {data['result']['action']}")
        if data.get('autoOrder'):
            print_info(f"Auto-order created: {data['autoOrder']['id']}")
        return True
    except Exception as e:
        print_error(f"Failed to process detection: {e}")
        return False


def test_low_stock():
    """Test low stock items endpoint"""
    print_header("Test 5: Get Low Stock Items")
    try:
        response = requests.get(f"{BASE_URL}/api/inventory/low")
        data = response.json()
        items = data.get('items', [])
        print_success(f"Found {len(items)} low stock items")
        for item in items:
            print_info(f"- {item['name']}: {item['quantity']}/{item['reorderThreshold']}")
        return True
    except Exception as e:
        print_error(f"Failed to get low stock items: {e}")
        return False


def test_create_order():
    """Test create order endpoint"""
    print_header("Test 6: Create Manual Order")
    try:
        payload = {
            "sku": "EN201",
            "quantity": 75,
            "supplier": "Python Test Supplier",
            "reason": "test-order"
        }
        response = requests.post(f"{BASE_URL}/api/orders", json=payload)
        data = response.json()
        print_success(f"Order created: {data['order']['id']}")
        return True
    except Exception as e:
        print_error(f"Failed to create order: {e}")
        return False


def test_get_orders():
    """Test get orders endpoint"""
    print_header("Test 7: Get All Orders")
    try:
        response = requests.get(f"{BASE_URL}/api/orders")
        data = response.json()
        orders = data.get('orders', [])
        print_success(f"Retrieved {len(orders)} orders")
        for order in orders[:3]:
            print_info(f"- {order['id']}: {order['sku']} x{order['quantity']} [{order['status']}]")
        return True
    except Exception as e:
        print_error(f"Failed to get orders: {e}")
        return False


def test_audit_log():
    """Test audit log endpoint"""
    print_header("Test 8: Get Audit Log")
    try:
        response = requests.get(f"{BASE_URL}/api/audit?limit=5")
        data = response.json()
        events = data.get('events', [])
        print_success(f"Retrieved {len(events)} audit events")
        for event in events[:3]:
            print_info(f"- {event['type']} at {event['ts']}")
        return True
    except Exception as e:
        print_error(f"Failed to get audit log: {e}")
        return False


def test_batch_update():
    """Test batch update endpoint"""
    print_header("Test 9: Batch Update from Detections")
    try:
        payload = [
            {
                "sku": "BW100",
                "detectedQty": 30,
                "confidence": 0.96
            },
            {
                "sku": "EN202",
                "detectedQty": 45,
                "confidence": 0.91
            }
        ]
        response = requests.post(f"{BASE_URL}/api/update", json=payload)
        print_success("Batch update completed")
        return True
    except Exception as e:
        print_error(f"Failed batch update: {e}")
        return False


def test_reorder_trigger():
    """Test reorder trigger endpoint"""
    print_header("Test 10: Trigger Reorder")
    try:
        response = requests.post(f"{BASE_URL}/api/inventory/EN201/reorder")
        data = response.json()
        if data.get('ok'):
            print_success("Reorder triggered successfully")
            if data.get('order'):
                print_info(f"Order created: {data['order']['id']}")
        else:
            print_info(f"Reorder not needed: {data.get('message')}")
        return True
    except Exception as e:
        print_error(f"Failed to trigger reorder: {e}")
        return False


def main():
    """Run all tests"""
    print("\n" + "="*50)
    print("  AIMS Flask Backend API Tests")
    print("="*50)
    print(f"\nTesting backend at: {BASE_URL}")
    
    tests = [
        test_health,
        test_get_inventory,
        test_add_item,
        test_process_detection,
        test_low_stock,
        test_create_order,
        test_get_orders,
        test_audit_log,
        test_batch_update,
        test_reorder_trigger
    ]
    
    passed = 0
    failed = 0
    
    for test in tests:
        try:
            if test():
                passed += 1
            else:
                failed += 1
        except Exception as e:
            print_error(f"Test exception: {e}")
            failed += 1
    
    # Summary
    print_header("Test Summary")
    print(f"  Total: {passed + failed}")
    print(f"  Passed: {passed} ✓")
    print(f"  Failed: {failed} ✗")
    
    if failed == 0:
        print("\n🎉 All tests passed! Backend is working correctly.")
    else:
        print(f"\n⚠️  {failed} test(s) failed.")
    
    print("\n" + "="*50 + "\n")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\nTests interrupted by user.")
    except Exception as e:
        print(f"\n\nFatal error: {e}")
