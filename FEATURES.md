# AIMS - Enhanced Features Documentation

## 🚀 New Features Implemented

### 1. **Inventory Management (CRUD Operations)**

#### ✅ Add New Items
- **UI**: Click "Add Item" button in Inventory Management section
- **Features**: 
  - Enter SKU, name, quantity, reorder threshold, and reorder quantity
  - Real-time validation
  - Toast notifications on success/error

#### ✅ Edit Items
- **UI**: Click Edit icon (pencil) on any inventory item
- **Features**:
  - Update all item properties except SKU
  - Pre-filled form with current values
  - Instant feedback

#### ✅ Delete Items
- **UI**: Click Delete icon (trash) on any inventory item
- **Features**:
  - Confirmation dialog before deletion
  - Safe deletion with audit trail

#### 📡 API Endpoints
```
POST   /api/add                      # Add new item
GET    /api/inventory/<sku>          # Get specific item
PUT    /api/inventory/<sku>          # Update item
DELETE /api/inventory/<sku>          # Delete item
```

---

### 2. **Low-Stock Alerts & Notifications**

#### ✅ Visual Indicators
- **Color coding**: Red background for out-of-stock, orange for low stock
- **Status badges**: Clear labels (In Stock, Low Stock, Out of Stock)
- **Progress bars**: Visual stock level indicators

#### ✅ Automatic Alerts
- System automatically creates alerts when stock falls below threshold
- Alerts appear in the Alerts Panel with severity levels
- Toast notifications for real-time updates

#### ✅ Auto-Generated Purchase Orders
- Automatically creates PO when stock < threshold
- Configurable reorder quantity per item
- Manager notification option

---

### 3. **Purchase Orders Management**

#### ✅ PO Table Features
- **Columns**: PO ID, SKU, Quantity, Supplier, Status, Actions
- **Real-time updates**: Auto-refreshes every 5 seconds
- **Status tracking**: Pending → Approved → Delivered / Rejected

#### ✅ Order Actions
- **Approve**: Manager approves purchase order
- **Reject**: Decline order with reason
- **Mark Delivered**: Updates inventory automatically

#### 📡 API Endpoints
```
GET  /api/orders                     # List all orders
POST /api/orders                     # Create new order
GET  /api/orders/<id>                # Get specific order
PUT  /api/orders/<id>/approve        # Approve order
PUT  /api/orders/<id>/reject         # Reject order
PUT  /api/orders/<id>/deliver        # Mark as delivered
```

---

### 4. **Anomaly & Theft Alerts**

#### ✅ Alert Types
- **Theft**: Item removed without transaction
- **Anomaly**: Unusual stock patterns
- **Stockout**: Critical low stock
- **System**: Technical issues

#### ✅ Severity Levels
- 🔴 **Critical**: Immediate attention required
- 🟠 **High**: Important but not urgent
- 🟡 **Medium**: Monitor situation
- 🔵 **Low**: Informational

#### ✅ Alert Actions
- **Acknowledge**: Mark alert as seen
- **Investigate**: Open investigation workflow
- **Resolve**: Mark issue as fixed

#### 📡 API Endpoints
```
GET  /api/alerts                     # List alerts (with filters)
POST /api/alerts                     # Create alert
GET  /api/alerts/<id>                # Get specific alert
PUT  /api/alerts/<id>/acknowledge    # Acknowledge alert
PUT  /api/alerts/<id>/resolve        # Resolve alert
```

---

### 5. **System Health Indicator**

#### ✅ Service Monitoring
- **Vision Core**: AI detection service status
- **Analytics Engine**: Data processing status
- **Backend API**: Server connectivity

#### ✅ Health Metrics
- Service uptime indicators (✅/❌)
- Pending alerts count
- Critical alerts count
- Auto-refresh every 3 seconds

#### 📡 API Endpoint
```
GET /api/health                      # System health check
```

**Response**:
```json
{
  "ok": true,
  "status": "running",
  "services": {
    "visionCore": true,
    "analyticsEngine": true,
    "backend": true
  },
  "stats": {
    "pendingAlerts": 2,
    "criticalAlerts": 1
  }
}
```

---

### 6. **Search & Filter**

#### ✅ Search Functionality
- **Search by**: SKU or item name
- **Real-time**: Results update as you type
- **Case-insensitive**: Flexible matching

#### ✅ Status Filters
- **All Items**: Show everything
- **In Stock**: Normal inventory levels
- **Low Stock**: Below reorder threshold
- **Out of Stock**: Zero quantity

---

### 7. **Dashboard Analytics**

#### ✅ KPI Cards
- **Total SKUs**: Number of unique items
- **Total Units**: Sum of all quantities
- **Stock Value**: Estimated inventory value
- **Low Stock**: Items needing reorder
- **Out of Stock**: Items unavailable

#### ✅ Real-time Updates
- Auto-refresh every 10 seconds
- Last update timestamp displayed
- Smooth transitions and animations

---

### 8. **Toast Notifications**

#### ✅ Notification Types
- **Success**: Green checkmark for completed actions
- **Error**: Red alert for failures
- **Warning**: Yellow caution for issues
- **Info**: Blue information messages

#### ✅ Use Cases
- Item added/updated/deleted
- Order approved/rejected/delivered
- Alert acknowledged/resolved
- System errors and warnings

---

### 9. **Dark/Light Theme Toggle**

#### ✅ Features
- **Toggle button**: Moon/Sun icon in navigation
- **Auto-detection**: Respects system preference
- **Persistent**: Saves preference to localStorage
- **Smooth transitions**: Fade between themes

#### ✅ Dark Mode Coverage
- All components styled for dark mode
- Maintains readability and contrast
- Consistent color scheme throughout

---

## 🎯 Usage Examples

### Test Script
Run the comprehensive test script to populate data:

```bash
cd backend
python test_features.py
```

This will:
1. Test inventory CRUD operations
2. Create sample purchase orders
3. Generate test alerts (theft, anomaly, system)
4. Demonstrate low-stock workflow
5. Verify system health monitoring

### Manual Testing

1. **Start Backend**:
   ```bash
   cd backend
   python app.py
   ```

2. **Start Frontend**:
   ```bash
   cd frontend
   npm run dev
   ```

3. **Open Dashboard**:
   Visit `http://localhost:5173/dashboard`

4. **Test Features**:
   - Add a new item via "Add Item" button
   - Edit an existing item
   - Create a detection to reduce stock
   - Watch purchase order auto-generate
   - Approve and deliver the order
   - Acknowledge and resolve alerts
   - Toggle dark/light theme

---

## 📊 Complete Feature Checklist

### ✅ Core Features (Implemented)
- [x] Add/Edit/Delete inventory items
- [x] Low-stock visual alerts
- [x] Auto-generate purchase orders
- [x] Purchase order approval workflow
- [x] Anomaly/theft alert system
- [x] System health monitoring
- [x] Search & filter inventory
- [x] Real-time toast notifications
- [x] Dark/light theme toggle

### ✅ Advanced Features (Implemented)
- [x] Dashboard analytics summary
- [x] Real-time data polling
- [x] Audit trail for all operations
- [x] Batch inventory updates
- [x] Manual reorder triggers
- [x] Alert severity levels
- [x] Order status tracking

### 💎 Nice-to-Have (Future Enhancements)
- [ ] User login & authentication
- [ ] Role-based permissions
- [ ] Export reports (CSV/PDF/Excel)
- [ ] Email/SMS notifications
- [ ] Advanced analytics charts
- [ ] Waste/expiry tracking
- [ ] Supplier management
- [ ] Multi-location support

---

## 🔧 Technical Architecture

### Backend (Flask)
- **Framework**: Flask with CORS support
- **Data Storage**: JSON files (easily replaceable with DB)
- **Modules**:
  - `inventory.py` - Stock management
  - `orders.py` - Purchase order handling
  - `alerts.py` - Alert/anomaly system
  - `detection.py` - AI detection processing
  - `audit.py` - Event logging

### Frontend (React + TypeScript)
- **Framework**: React 18 with TypeScript
- **UI Library**: shadcn/ui components
- **Styling**: Tailwind CSS with dark mode
- **Icons**: lucide-react
- **Routing**: React Router
- **State**: React hooks (useState, useEffect)

### Real-time Updates
- **Polling**: 3-10 second intervals per component
- **Optimistic updates**: Immediate UI feedback
- **Error handling**: Toast notifications
- **Data synchronization**: Auto-refresh on changes

---

## 🚦 API Reference Summary

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/health` | GET | System health check |
| `/api/inventory` | GET | List all items |
| `/api/inventory/<sku>` | GET/PUT/DELETE | Item operations |
| `/api/inventory/low` | GET | Low stock items |
| `/api/add` | POST | Add new item |
| `/api/orders` | GET/POST | Order management |
| `/api/orders/<id>/*` | PUT | Order actions |
| `/api/alerts` | GET/POST | Alert management |
| `/api/alerts/<id>/*` | PUT | Alert actions |
| `/api/detection` | POST | Process AI detection |
| `/api/audit` | GET | View audit log |

---

## 🎨 UI Components

### Custom Components
- `EnhancedInventoryTable` - Full CRUD table with search/filter
- `InventoryManagementModal` - Add/Edit dialog
- `PurchaseOrdersPanel` - Order management interface
- `AlertsPanel` - Alert/anomaly display
- `SystemHealthIndicator` - Service status monitor
- `ThemeToggle` - Dark/light mode switcher

### shadcn/ui Components
- Dialog, Button, Input, Label
- Select, Badge, Toast
- All styled with Tailwind CSS

---

## 📝 Notes

- All operations are audited in `backend/data/audit.json`
- Inventory persists in `backend/data/inventory.json`
- Orders stored in `backend/data/orders.json`
- Alerts saved in `backend/data/alerts.json`
- Theme preference stored in browser localStorage

---

## 🙏 Support

For issues or questions:
1. Check the error console (F12)
2. Review audit logs in backend
3. Run `test_features.py` to verify setup
4. Ensure both frontend and backend are running
