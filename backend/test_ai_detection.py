"""
AI Object Detection Test Script
Tests the detection API endpoints and functionality
"""

import requests
import json
from datetime import datetime

BASE_URL = "http://localhost:5000/api"

def test_health_check():
    """Test if backend is running"""
    print("\n🔍 Testing Health Check...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Backend is running: {data['status']}")
            print(f"   Services: {data['services']}")
            return True
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error connecting to backend: {e}")
        return False

def test_single_detection():
    """Test single product detection"""
    print("\n🔍 Testing Single Detection...")
    
    detection = {
        "sku": "BW100",
        "count": 12,
        "source": "ai-vision-system",
        "confidence": 0.93,
        "timestamp": datetime.utcnow().isoformat(),
        "bbox": {
            "x": 0.25,
            "y": 0.30,
            "width": 0.20,
            "height": 0.25
        },
        "category": "Beverages",
        "name": "Bottled Water 1L"
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/detection",
            json=detection,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Detection processed successfully")
            print(f"   Action: {data['result']['action']}")
            print(f"   Item: {data['result']['item']['name']}")
            print(f"   Quantity: {data['result']['item']['quantity']}")
            print(f"   Confidence: {data['result']['detection']['confidence']}")
            return True
        else:
            print(f"❌ Detection failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_batch_detection():
    """Test batch detection processing"""
    print("\n🔍 Testing Batch Detection...")
    
    detections = [
        {
            "sku": "EN201",
            "count": 5,
            "confidence": 0.88,
            "source": "ai-vision-system",
            "name": "Energy Drink 250ml",
            "category": "Beverages"
        },
        {
            "sku": "SN301",
            "count": 8,
            "confidence": 0.85,
            "source": "ai-vision-system",
            "name": "Potato Chips",
            "category": "Snacks"
        },
        {
            "sku": "CD401",
            "count": 3,
            "confidence": 0.91,
            "source": "ai-vision-system",
            "name": "Chocolate Bar",
            "category": "Candy"
        }
    ]
    
    try:
        response = requests.post(
            f"{BASE_URL}/detection/batch",
            json=detections,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            data = response.json()
            result = data['result']
            print(f"✅ Batch processed successfully")
            print(f"   Processed: {result['processed']}")
            print(f"   Rejected: {result['rejected']}")
            print(f"   Errors: {result['errors']}")
            print(f"   Stats: {result['stats']}")
            return True
        else:
            print(f"❌ Batch detection failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_detection_stats():
    """Test getting detection statistics"""
    print("\n🔍 Testing Detection Statistics...")
    
    try:
        response = requests.get(f"{BASE_URL}/detection/stats")
        
        if response.status_code == 200:
            data = response.json()
            stats = data['stats']
            print(f"✅ Statistics retrieved successfully")
            print(f"   Total Detections: {stats['totalDetections']}")
            print(f"   Successful Updates: {stats['successfulUpdates']}")
            print(f"   Failed Updates: {stats['failedUpdates']}")
            print(f"   Avg Confidence: {stats['avgConfidence']:.1%}")
            print(f"   Min Threshold: {stats['minConfidenceThreshold']:.1%}")
            return True
        else:
            print(f"❌ Failed to get stats: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_detection_history():
    """Test getting detection history"""
    print("\n🔍 Testing Detection History...")
    
    try:
        response = requests.get(f"{BASE_URL}/detection/history?limit=10")
        
        if response.status_code == 200:
            data = response.json()
            history = data['history']
            print(f"✅ History retrieved successfully")
            print(f"   Records: {len(history)}")
            if history:
                print(f"   Latest Detection:")
                latest = history[-1]
                print(f"     SKU: {latest['sku']}")
                print(f"     Count: {latest['count']}")
                print(f"     Confidence: {latest['confidence']:.1%}")
                print(f"     Action: {latest['action']}")
            return True
        else:
            print(f"❌ Failed to get history: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_update_threshold():
    """Test updating confidence threshold"""
    print("\n🔍 Testing Threshold Update...")
    
    try:
        # Update threshold to 0.80
        response = requests.put(
            f"{BASE_URL}/detection/threshold",
            json={"threshold": 0.80},
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Threshold updated successfully")
            print(f"   New Threshold: {data['threshold']:.1%}")
            
            # Reset back to 0.70
            requests.put(
                f"{BASE_URL}/detection/threshold",
                json={"threshold": 0.70},
                headers={"Content-Type": "application/json"}
            )
            print(f"   Reset to: 0.70 (70%)")
            return True
        else:
            print(f"❌ Failed to update threshold: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_low_confidence_rejection():
    """Test that low confidence detections are rejected"""
    print("\n🔍 Testing Low Confidence Rejection...")
    
    detection = {
        "sku": "TEST001",
        "count": 1,
        "confidence": 0.50,  # Below 0.70 threshold
        "source": "ai-vision-system"
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/detection",
            json=detection,
            headers={"Content-Type": "application/json"}
        )
        
        if response.status_code == 200:
            data = response.json()
            if data.get('rejected'):
                print(f"✅ Low confidence correctly rejected")
                print(f"   Reason: {data.get('reason')}")
                return True
            else:
                print(f"❌ Low confidence was not rejected!")
                return False
        else:
            print(f"❌ Request failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_inventory_verification():
    """Verify inventory was updated"""
    print("\n🔍 Testing Inventory Update Verification...")
    
    try:
        response = requests.get(f"{BASE_URL}/inventory")
        
        if response.status_code == 200:
            data = response.json()
            items = data['items']
            print(f"✅ Inventory retrieved successfully")
            print(f"   Total Items: {len(items)}")
            
            # Check for our test items
            test_skus = ['BW100', 'EN201', 'SN301', 'CD401']
            found = [item for item in items if item['sku'] in test_skus]
            print(f"   Test Items Found: {len(found)}/{len(test_skus)}")
            
            for item in found:
                print(f"     - {item['sku']}: {item['name']} (Qty: {item['quantity']})")
            
            return True
        else:
            print(f"❌ Failed to get inventory: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def run_all_tests():
    """Run all tests in sequence"""
    print("=" * 60)
    print("🚀 AI OBJECT DETECTION TEST SUITE")
    print("=" * 60)
    
    tests = [
        ("Health Check", test_health_check),
        ("Single Detection", test_single_detection),
        ("Batch Detection", test_batch_detection),
        ("Detection Stats", test_detection_stats),
        ("Detection History", test_detection_history),
        ("Threshold Update", test_update_threshold),
        ("Low Confidence Rejection", test_low_confidence_rejection),
        ("Inventory Verification", test_inventory_verification),
    ]
    
    results = []
    
    for name, test_func in tests:
        try:
            result = test_func()
            results.append((name, result))
        except Exception as e:
            print(f"❌ Test crashed: {e}")
            results.append((name, False))
    
    # Print summary
    print("\n" + "=" * 60)
    print("📊 TEST SUMMARY")
    print("=" * 60)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {name}")
    
    print(f"\n{'=' * 60}")
    print(f"Results: {passed}/{total} tests passed ({passed/total*100:.0f}%)")
    print(f"{'=' * 60}\n")
    
    if passed == total:
        print("🎉 All tests passed! AI Object Detection is working perfectly!")
    elif passed > total / 2:
        print("⚠️ Most tests passed, but some features need attention.")
    else:
        print("❌ Multiple tests failed. Check backend configuration.")

if __name__ == "__main__":
    run_all_tests()
