# 🚀 Quick Start Guide - AIMS Enhanced Features

## Prerequisites
- Python 3.8+ with Flask, Flask-CORS, requests
- Node.js 18+ with npm

## Installation & Setup

### 1. Backend Setup
```powershell
cd backend
pip install -r requirements.txt
```

### 2. Frontend Setup
```powershell
cd frontend
npm install
```

## Running the Application

### Option 1: Using PowerShell Scripts (Recommended)

**Start Backend:**
```powershell
cd backend
.\start.ps1
```

**Start Frontend:**
```powershell
cd frontend
.\start.ps1
```

### Option 2: Manual Start

**Terminal 1 - Backend:**
```powershell
cd backend
python app.py
```
Backend will run on: `http://localhost:5000`

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```
Frontend will run on: `http://localhost:3000`

## Testing the Features

### 1. Populate Sample Data
```powershell
cd backend
python test_features.py
```

This will create:
- Test inventory items
- Sample purchase orders (pending, approved, delivered)
- Various alerts (critical, high, medium severity)
- Low stock scenarios

### 2. Access the Dashboard
Open your browser to: **http://localhost:3000/dashboard**

## Feature Tour

### 📦 Inventory Management
1. **Add Item**: Click "Add Item" button
   - Enter: SKU, Name, Quantity, Threshold, Reorder Qty
   - Submit to create new inventory item

2. **Edit Item**: Click pencil icon on any item
   - Modify any field except SKU
   - Save changes

3. **Delete Item**: Click trash icon
   - Confirm deletion in dialog

4. **Search**: Use search bar for SKU or name
5. **Filter**: Select status filter (All, In Stock, Low Stock, Out of Stock)

### 🛒 Purchase Orders
1. **View Orders**: See all POs with status
2. **Approve Order**: Click "Approve" on pending orders
3. **Reject Order**: Click "Reject" to decline
4. **Mark Delivered**: Click "Mark Delivered" on approved orders
   - Automatically updates inventory

### 🚨 Alerts & Anomalies
1. **View Alerts**: Color-coded by severity
2. **Acknowledge**: Mark alert as seen
3. **Investigate**: Open investigation workflow
4. **Resolve**: Close resolved issues

### 💊 System Health
- Real-time service status
- Pending/critical alert counts
- Auto-refreshes every 3 seconds

### 🎨 Theme Toggle
- Click Moon/Sun icon in navigation
- Switches between light/dark mode
- Preference saved to browser

### 🔔 Notifications
Toast notifications appear for:
- Successful operations (green)
- Errors (red)
- Warnings (yellow)
- Info messages (blue)

## Testing Low Stock Workflow

### Scenario: Trigger Auto-Reorder
1. Go to dashboard
2. Click on "Test Detections" section
3. Select an item (e.g., "BW100")
4. Set detection count below threshold (e.g., 5)
5. Click "Send Detection"
6. Watch for:
   - Low stock alert created
   - Purchase order auto-generated
   - Toast notification appears
   - Item highlighted in orange/red

### Scenario: Complete Purchase Order
1. Navigate to Purchase Orders panel
2. Find the auto-generated order (status: pending)
3. Click "Approve"
4. Click "Mark Delivered"
5. Verify inventory updated with new quantity

## API Testing with curl

### Check Health
```powershell
curl http://localhost:5000/api/health
```

### Get Inventory
```powershell
curl http://localhost:5000/api/inventory
```

### Create Alert
```powershell
curl -X POST http://localhost:5000/api/alerts `
  -H "Content-Type: application/json" `
  -d '{\"type\":\"theft\",\"severity\":\"critical\",\"message\":\"Test alert\",\"sku\":\"BW100\"}'
```

### Get Alerts
```powershell
curl http://localhost:5000/api/alerts
```

## Troubleshooting

### Backend won't start
- Check if port 5000 is available
- Verify Python dependencies: `pip list`
- Check for errors in terminal output

### Frontend won't start
- Delete `node_modules` and run `npm install` again
- Check if port 3000 is available
- Clear npm cache: `npm cache clean --force`

### API calls failing
- Ensure backend is running on port 5000
- Check browser console (F12) for errors
- Verify proxy settings in `vite.config.ts`

### Data not persisting
- Check `backend/data/` folder exists
- Verify write permissions
- Check for JSON parsing errors in backend logs

### Theme not switching
- Clear browser cache
- Check localStorage in browser dev tools
- Verify Tailwind dark mode config

## File Locations

### Backend Data Files
- Inventory: `backend/data/inventory.json`
- Orders: `backend/data/orders.json`
- Alerts: `backend/data/alerts.json`
- Audit: `backend/data/audit.json`

### Configuration
- Backend: `backend/app.py`
- Frontend: `frontend/vite.config.ts`
- Tailwind: `frontend/tailwind.config.js`

## Development Tips

### Hot Reload
Both frontend and backend support hot reload:
- **Frontend**: Vite auto-reloads on file changes
- **Backend**: Flask debug mode reloads on Python file changes

### Adding New Components
```bash
cd frontend
npx shadcn@latest add <component-name>
```

### Viewing Logs
- **Backend**: Terminal output or `backend/data/audit.json`
- **Frontend**: Browser console (F12)

## Production Deployment Notes

⚠️ **This is a development setup**

For production:
1. Replace Flask dev server with Gunicorn/uWSGI
2. Use proper database (PostgreSQL, MySQL) instead of JSON files
3. Add authentication & authorization
4. Enable HTTPS
5. Build frontend: `npm run build`
6. Serve frontend with Nginx/Apache
7. Set up proper CORS policies
8. Add rate limiting and security headers

## Support & Documentation

- Full features: See `FEATURES.md`
- Architecture: See `backend/ARCHITECTURE.md`
- API docs: See backend README

## Quick Commands Cheat Sheet

```powershell
# Start everything
cd backend; python app.py          # Terminal 1
cd frontend; npm run dev           # Terminal 2

# Test features
cd backend; python test_features.py

# Access application
http://localhost:3000              # Landing page
http://localhost:3000/dashboard    # Dashboard
http://localhost:5000/api/health   # API health check

# Reset data
curl -X DELETE http://localhost:5000/api/reset
```

---

**Ready to explore!** 🎉

Visit http://localhost:3000/dashboard to see all features in action!
