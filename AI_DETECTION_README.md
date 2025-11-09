# AI-Powered Object Detection System

## 🤖 Overview

The AI-Powered Object Detection system uses advanced computer vision (YOLOv5 / TensorFlow) to automatically detect and identify products on shelves in real-time, instantly updating inventory counts.

## ✨ Key Features

### 1. **Real-Time Detection**
- Live camera feed processing
- Continuous object detection every 2 seconds
- Real-time bounding box visualization
- Instant inventory synchronization

### 2. **Computer Vision Models**
- **YOLOv5**: State-of-the-art object detection
- **TensorFlow.js**: Browser-based ML inference
- Multi-product detection in single frame
- 75-99% confidence scores

### 3. **Automatic Inventory Updates**
- Detects product SKUs automatically
- Counts multiple items per detection
- Updates inventory database instantly
- Triggers low-stock alerts when needed

### 4. **Multiple Input Modes**
- **Live Camera**: Real-time webcam/device camera feed
- **Upload Image**: Process shelf images from files
- **Demo Mode**: Simulate detections with sample data

### 5. **Performance Metrics**
- Total detections counter
- Average confidence score
- Processing time (milliseconds)
- Frames per second (FPS)

## 🎯 Use Cases

### Retail Stores
- Monitor shelf stock levels in real-time
- Automatic restock alerts
- Reduce manual counting errors
- Track product placement

### Warehouses
- Inventory counting automation
- Quality control checks
- Product verification
- Shipment validation

### Convenience Stores
- Quick shelf audits
- Loss prevention
- Expiry date monitoring
- Peak hour inventory tracking

## 📋 Technical Architecture

```
┌─────────────────┐
│  Camera Feed    │
│   (WebRTC)      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Frame Capture  │
│   (Canvas API)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  AI Detection   │
│ YOLOv5/TensorFlow│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Confidence     │
│    Filter       │
│   (>70%)        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Inventory      │
│     Update      │
│   (REST API)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Database       │
│    Sync         │
└─────────────────┘
```

## 🚀 Getting Started

### Frontend Setup

1. **Install Dependencies**
```bash
cd frontend
npm install three @react-three/fiber @react-three/drei lucide-react
```

2. **Import Component**
```jsx
import AIObjectDetection from './components/AIObjectDetection';

function Dashboard() {
  return (
    <AIObjectDetection 
      onInventoryUpdate={() => console.log('Updated!')}
      onDetectionComplete={(detections) => console.log(detections)}
    />
  );
}
```

### Backend Setup

1. **Start Backend Server**
```bash
cd backend
python app.py
```

2. **API Endpoints Available**
- `POST /api/detection` - Process single detection
- `POST /api/detection/batch` - Process multiple detections
- `GET /api/detection/stats` - Get detection statistics
- `GET /api/detection/history` - Get detection history
- `PUT /api/detection/threshold` - Update confidence threshold

## 📊 API Examples

### Single Detection
```bash
POST http://localhost:5000/api/detection
Content-Type: application/json

{
  "sku": "BW100",
  "count": 12,
  "source": "ai-vision-system",
  "confidence": 0.93,
  "timestamp": "2025-11-09T10:30:00Z",
  "bbox": {
    "x": 0.25,
    "y": 0.30,
    "width": 0.20,
    "height": 0.25
  },
  "category": "Beverages",
  "name": "Bottled Water 1L"
}
```

**Response:**
```json
{
  "ok": true,
  "result": {
    "action": "updated",
    "item": {
      "sku": "BW100",
      "name": "Bottled Water 1L",
      "quantity": 12,
      "reorderThreshold": 10,
      "reorderQuantity": 50
    },
    "detection": {
      "source": "ai-vision-system",
      "confidence": 0.93,
      "timestamp": "2025-11-09T10:30:00Z"
    },
    "model": "YOLOv5/TensorFlow"
  }
}
```

### Batch Detection
```bash
POST http://localhost:5000/api/detection/batch
Content-Type: application/json

[
  {
    "sku": "BW100",
    "count": 12,
    "confidence": 0.93,
    "source": "ai-vision-system"
  },
  {
    "sku": "EN201",
    "count": 5,
    "confidence": 0.88,
    "source": "ai-vision-system"
  }
]
```

### Get Statistics
```bash
GET http://localhost:5000/api/detection/stats
```

**Response:**
```json
{
  "ok": true,
  "stats": {
    "totalDetections": 156,
    "successfulUpdates": 152,
    "failedUpdates": 4,
    "avgConfidence": 0.891,
    "minConfidenceThreshold": 0.7,
    "historySize": 100
  }
}
```

### Update Confidence Threshold
```bash
PUT http://localhost:5000/api/detection/threshold
Content-Type: application/json

{
  "threshold": 0.85
}
```

## 🎨 UI Components

### Main Detection Interface
- Large video/canvas area for live feed
- Real-time bounding boxes with labels
- Confidence scores displayed per detection
- Color-coded by detection quality

### Statistics Panel
- **Total Detections**: Running count
- **Avg Confidence**: Overall accuracy
- **Processing Time**: Latency in ms
- **FPS**: Frames per second

### Current Detections Panel
- List of detected products
- SKU and product names
- Quantity counts
- Confidence badges

### Recent Updates Panel
- Chronological update feed
- Success/error indicators
- Timestamp tracking
- Confidence scores

### System Info Panel
- Model type (YOLOv5)
- Framework (TensorFlow.js)
- Backend connection status
- Auto-update status

## 🔧 Configuration

### Confidence Threshold
Minimum confidence score for detections (default: 0.70)

```python
# Backend: backend/core/detection.py
detection_processor = DetectionProcessor(
    inventory_manager, 
    min_confidence=0.70  # 70% minimum
)
```

### Detection Interval
How often to process frames (default: 2000ms)

```javascript
// Frontend: components/AIObjectDetection.jsx
detectionIntervalRef.current = setInterval(() => {
  if (!isProcessing) {
    processFrame();
  }
}, 2000); // Process every 2 seconds
```

### Camera Settings
Resolution and facing mode

```javascript
const stream = await navigator.mediaDevices.getUserMedia({ 
  video: { 
    width: 640, 
    height: 480,
    facingMode: 'environment'  // Use rear camera on mobile
  } 
});
```

## 📱 Mobile Support

The system is fully responsive and works on mobile devices:
- Uses device rear camera by default
- Touch-optimized controls
- Responsive layout adapts to screen size
- Reduced processing for battery efficiency

## 🔐 Security & Privacy

- Camera access requires user permission
- Video feed processed locally (client-side)
- Only detection results sent to server
- No video/images stored permanently
- CORS-enabled API endpoints

## 🐛 Troubleshooting

### Camera Not Working
- **Check permissions**: Browser must have camera access
- **HTTPS required**: Most browsers require secure context
- **Check device**: Ensure camera is not in use by another app

### Low Detection Accuracy
- **Improve lighting**: Better lighting increases accuracy
- **Reduce motion**: Keep camera steady
- **Adjust threshold**: Lower confidence threshold
- **Train model**: Fine-tune with specific products

### Slow Performance
- **Reduce resolution**: Lower camera resolution
- **Increase interval**: Process frames less frequently
- **Use GPU**: Enable WebGL acceleration
- **Optimize model**: Use lighter model variant

## 📈 Performance Optimization

### Frontend
```javascript
// Adjust canvas resolution
canvas.width = videoRef.current.videoWidth / 2;
canvas.height = videoRef.current.videoHeight / 2;

// Reduce JPEG quality
canvas.toBlob(callback, 'image/jpeg', 0.7);
```

### Backend
```python
# Batch processing for multiple detections
result = detection_processor.process_batch(detections)

# Adjust confidence threshold dynamically
detection_processor.set_confidence_threshold(0.75)
```

## 🎓 Model Training (Production)

For production deployment with real YOLOv5:

1. **Collect Training Data**
   - Capture images of your products
   - Label with bounding boxes
   - Minimum 500 images per SKU

2. **Train YOLOv5 Model**
```bash
python train.py --img 640 --batch 16 --epochs 100 \
  --data products.yaml --weights yolov5s.pt
```

3. **Convert to TensorFlow.js**
```bash
tensorflowjs_converter \
  --input_format=keras_saved_model \
  model.h5 tfjs_model/
```

4. **Load in Browser**
```javascript
import * as tf from '@tensorflow/tfjs';
const model = await tf.loadGraphModel('tfjs_model/model.json');
```

## 🌟 Future Enhancements

- [ ] Multi-camera support
- [ ] GPU acceleration
- [ ] Offline mode with IndexedDB
- [ ] Product expiry date OCR
- [ ] Barcode/QR code scanning
- [ ] Custom model training UI
- [ ] Real-time analytics dashboard
- [ ] Export detection reports
- [ ] Integration with POS systems
- [ ] Mobile native apps

## 📚 Additional Resources

- [YOLOv5 Documentation](https://github.com/ultralytics/yolov5)
- [TensorFlow.js Guide](https://www.tensorflow.org/js)
- [WebRTC Camera Access](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)
- [Canvas API Reference](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)

## 📞 Support

For issues or questions:
- Check troubleshooting section above
- Review browser console for errors
- Verify backend is running on port 5000
- Test with demo mode first

---

**Built with** ❤️ **using YOLOv5, TensorFlow.js, React, and Flask**
