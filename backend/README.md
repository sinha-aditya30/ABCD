# AIMS Flask Backend

Flask backend for the Autonomous Inventory Management System running on port 5000.

## Features

- **Inventory Management**: Track items with SKU, quantity, reorder thresholds
- **Detection Processing**: Process AI/ML detection events and update inventory
- **Automatic Reordering**: Create orders when inventory falls below threshold
- **Audit Trail**: Track all system events and changes
- **JSON Persistence**: All data stored in JSON files (no database required)

## Setup

### Prerequisites

- Python 3.8 or higher
- pip (Python package installer)

### Installation

1. Navigate to the backend directory:
```powershell
cd backend
```

2. Create a virtual environment (recommended):
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

3. Install dependencies:
```powershell
pip install -r requirements.txt
```

### Running the Server

```powershell
python app.py
```

The server will start on `http://localhost:5000` and automatically initialize with demo data.

### Alternative: Run without virtual environment

```powershell
python app.py
```

## API Endpoints

### Health Check
```
GET /api/health
```
Returns server status and timestamp.

### Inventory Management

#### Get All Inventory
```
GET /api/inventory
```
Returns all inventory items.

**Example:**
```powershell
curl http://localhost:5000/api/inventory
```

#### Get Low Stock Items
```
GET /api/inventory/low
```
Returns items below reorder threshold.

#### Update Inventory from Detections
```
POST /api/update
```
Batch update inventory based on AI detections.

**Body:**
```json
[
  {"sku": "BW100", "detectedQty": 12, "confidence": 0.93},
  {"sku": "EN201", "detectedQty": 3, "confidence": 0.88}
]
```

**Example:**
```powershell
curl -X POST http://localhost:5000/api/update `
  -H "Content-Type: application/json" `
  -d '[{"sku":"BW100","detectedQty":12,"confidence":0.93}]'
```

#### Add/Update Item
```
POST /api/add
```
Manually add or update an inventory item.

**Body:**
```json
{
  "name": "New Item",
  "sku": "NEW001",
  "qty": 50,
  "min": 10
}
```

#### Reset Inventory
```
DELETE /api/reset
```
Reset inventory to default demo data.

### Detection Events

#### Process Detection
```
POST /api/detection
```
Process a detection event and automatically create reorders if needed.

**Body:**
```json
{
  "sku": "BW100",
  "count": 5,
  "source": "camera-1",
  "timestamp": "2025-11-09T10:30:00Z"
}
```

### Orders

#### Get All Orders
```
GET /api/orders
```
Returns all orders sorted by creation date.

#### Create Order
```
POST /api/orders
```
Create a new purchase order.

**Body:**
```json
{
  "sku": "BW100",
  "quantity": 50,
  "supplier": "Acme Corp",
  "reason": "manual-reorder"
}
```

#### Trigger Reorder for SKU
```
POST /api/inventory/<sku>/reorder
```
Check if reorder is needed and create order if below threshold.

### Audit

#### Get Audit Log
```
GET /api/audit?limit=200
```
Returns recent audit events (default limit: 200).

## Data Storage

All data is stored in JSON files in the `backend/data/` directory:

- `inventory.json` - Inventory items
- `orders.json` - Purchase orders
- `audit.json` - Audit trail events

## Integration with ML/AI

To integrate your AI detection pipeline:

```python
import requests

# Example: Send detection results to backend
detections = [
    {"sku": "BW100", "detectedQty": 12, "confidence": 0.93},
    {"sku": "EN201", "detectedQty": 3, "confidence": 0.88}
]

response = requests.post('http://localhost:5000/api/update', json=detections)
print(response.json())
```

Or use the detection endpoint for more advanced processing:

```python
detection_event = {
    "sku": "BW100",
    "count": 5,
    "source": "camera-warehouse-1",
    "timestamp": "2025-11-09T10:30:00Z"
}

response = requests.post('http://localhost:5000/api/detection', json=detection_event)
result = response.json()

if result.get('autoOrder'):
    print(f"Auto-order created: {result['autoOrder']}")
```

## Development

### Project Structure

```
backend/
├── app.py              # Main Flask application
├── requirements.txt    # Python dependencies
├── README.md          # This file
├── core/
│   ├── __init__.py
│   ├── inventory.py   # Inventory management
│   ├── detection.py   # Detection processing
│   ├── orders.py      # Order management
│   └── audit.py       # Audit logging
└── data/              # JSON data files (created on first run)
    ├── inventory.json
    ├── orders.json
    └── audit.json
```

### Running in Production

For production deployment, use a WSGI server like Gunicorn:

```powershell
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Environment Variables

- `PORT` - Server port (default: 5000)
- `FLASK_ENV` - Flask environment (development/production)

## Comparison with Node.js Backend

This Flask backend provides the same functionality as the existing Node.js backends:

| Feature | Node.js (server.js) | Node.js (server/index.js) | Flask Backend |
|---------|-------------------|-------------------------|---------------|
| Port | 5000 | 4000 | 5000 |
| Inventory CRUD | ✓ | ✓ | ✓ |
| Detection Processing | ✗ | ✓ | ✓ |
| Orders | ✗ | ✓ | ✓ |
| Audit Trail | ✗ | ✓ | ✓ |
| Auto-reordering | ✗ | ✓ | ✓ |
| Persistence | JSON | Prisma/SQLite | JSON |

The Flask backend combines the best features from both Node.js implementations and runs on port 5000 as requested.

## Testing

Test the endpoints with curl or any HTTP client:

```powershell
# Health check
curl http://localhost:5000/api/health

# Get inventory
curl http://localhost:5000/api/inventory

# Create detection event
curl -X POST http://localhost:5000/api/detection `
  -H "Content-Type: application/json" `
  -d '{"sku":"BW100","count":2}'
```

## License

Part of the AIMS (Autonomous Inventory Management System) project.
