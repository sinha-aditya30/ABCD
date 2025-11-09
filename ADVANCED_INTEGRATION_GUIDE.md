# Advanced Features Integration Guide

## Quick Start (5 Minutes)

### 1. Install Frontend Dependencies
```powershell
cd frontend
npm install three @react-three/fiber @react-three/drei
```

### 2. Install Backend Dependencies (for WhatsApp)
```powershell
cd backend/server
npm install
```

### 3. Add Route to Your App
Edit `frontend/src/App.tsx` or your router configuration:

```tsx
import AdvancedDemoPage from './pages/AdvancedDemoPage';

// Add to your routes
{
  path: '/advanced-demo',
  element: <AdvancedDemoPage />
}

// Or in React Router:
<Route path="/advanced-demo" element={<AdvancedDemoPage />} />
```

### 4. Start Everything
```powershell
# Terminal 1: Backend
cd backend
python app.py

# Terminal 2: Notification Server (optional - runs in mock mode by default)
cd backend/server
npm start

# Terminal 3: Frontend
cd frontend
npm run dev
```

### 5. Access Demo
Open browser: `http://localhost:5173/advanced-demo`

---

## Component Usage Examples

### Individual Components

#### Voice Assistant
```jsx
import VoiceAssistant from '../components/VoiceAssistant';

function MyDashboard() {
  return (
    <VoiceAssistant
      onShowLowStock={() => navigate('/inventory?filter=low')}
      onShowAnomalies={() => setView('alerts')}
      onCreatePO={(sku) => openPODialog(sku)}
      onShowESG={() => navigate('/sustainability')}
      onNavigate={(route) => navigate(route)}
    />
  );
}
```

#### WhatsApp Alerts
```jsx
import WhatsAppAlerts from '../components/WhatsAppAlerts';

function NotificationsPage() {
  return (
    <WhatsAppAlerts 
      inventory={inventoryData}
      purchaseOrders={purchaseOrders}
    />
  );
}
```

#### 3D Shelf Viewer
```jsx
import Shelf3DViewer from '../components/Shelf3DViewer';

function WarehouseView() {
  const [items, setItems] = useState([]);
  
  useEffect(() => {
    // Fetch inventory with positions
    fetch('/api/inventory')
      .then(res => res.json())
      .then(data => setItems(data));
  }, []);
  
  return (
    <Shelf3DViewer
      items={items}
      onSelectItem={(item) => setSelectedItem(item)}
      onCreatePO={(sku) => createPurchaseOrder(sku)}
    />
  );
}
```

#### ESG Impact Card
```jsx
import ESGImpactCard from '../components/ESGImpactCard';

function SustainabilityDashboard() {
  const [analyticsData, setAnalyticsData] = useState(null);
  
  useEffect(() => {
    fetch('/api/analytics/summary')
      .then(res => res.json())
      .then(data => setAnalyticsData(data));
  }, []);
  
  return (
    <ESGImpactCard 
      analyticsData={analyticsData}
      showTrends={true}
      showDetails={true}
    />
  );
}
```

---

## Integrating into Existing Dashboard

### Option 1: Add to Main Dashboard
Edit `frontend/src/pages/DashboardPage.tsx`:

```tsx
import VoiceAssistant from '../components/VoiceAssistant';
import ESGImpactCard from '../components/ESGImpactCard';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Add Voice Assistant at top */}
      <VoiceAssistant {...voiceHandlers} />
      
      {/* Your existing dashboard content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Existing KPIs */}
        <KPICard {...} />
        
        {/* Add ESG Impact */}
        <div className="lg:col-span-2">
          <ESGImpactCard />
        </div>
      </div>
      
      {/* Rest of your dashboard */}
    </div>
  );
}
```

### Option 2: Add Navigation Button
Edit your navigation/sidebar:

```tsx
import { Sparkles } from 'lucide-react';

// In your nav items
{
  name: 'Advanced Features',
  icon: Sparkles,
  href: '/advanced-demo',
  badge: 'New'
}
```

### Option 3: Add to Settings/Tools Menu
```tsx
<DropdownMenu>
  <DropdownMenuTrigger>Tools</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onClick={() => navigate('/advanced-demo')}>
      🚀 Advanced Features
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

---

## Backend Integration

### Integrate Notification Server into Main Backend

Edit `backend/app.py`:

```python
from flask import Flask, send_from_directory
import subprocess
import os

app = Flask(__name__)

# Your existing routes...

# Start notification server as subprocess (optional)
if os.environ.get('ENABLE_NOTIFICATIONS') == 'true':
    subprocess.Popen(['node', 'server/notify.js'])

# Or proxy to notification server
@app.route('/api/notify/<path:path>', methods=['GET', 'POST'])
def proxy_notify(path):
    import requests
    notify_url = f"http://localhost:5001/api/notify/{path}"
    
    if request.method == 'POST':
        resp = requests.post(notify_url, json=request.json)
    else:
        resp = requests.get(notify_url)
    
    return resp.json(), resp.status_code
```

### Or Run as Separate Service

Keep notification server separate (recommended for production):

```yaml
# docker-compose.yml
services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
  
  notify:
    build: ./backend/server
    ports:
      - "5001:5001"
    environment:
      - TWILIO_ACCOUNT_SID=${TWILIO_ACCOUNT_SID}
      - TWILIO_AUTH_TOKEN=${TWILIO_AUTH_TOKEN}
      - TWILIO_WHATSAPP_FROM=${TWILIO_WHATSAPP_FROM}
  
  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
```

---

## Customization Tips

### Voice Commands
Add custom commands in `VoiceAssistant.jsx`:

```javascript
// In processCommand function
else if (command.includes('your custom phrase')) {
  response = 'Your response';
  action = () => yourCustomAction();
}
```

### WhatsApp Templates
Add templates in `lib/notify.js`:

```javascript
export function getTemplates() {
  return {
    // ... existing templates
    custom_template: {
      name: 'Your Template',
      message: (param1, param2) => `Your message with ${param1} and ${param2}`,
    },
  };
}
```

### 3D Shelf Layout
Customize layout in `Shelf3DViewer.jsx`:

```javascript
// Custom positioning algorithm
const layoutItems = items.map((item, index) => ({
  ...item,
  position: [
    item.aisle * 2,  // X based on aisle
    item.shelf * 1,  // Y based on shelf height
    item.bay * 2     // Z based on bay
  ]
}));
```

### ESG Metrics
Configure assumptions in `utils/esgCalculator.js`:

```javascript
export const ESG_CONFIG = {
  AVERAGE_PRODUCT_WEIGHT_KG: 0.75,  // Your industry average
  CO2_EMISSION_FACTOR: 3.0,         // Your region's factor
  WATER_USAGE_FACTOR: 15,           // Your production water usage
  // ... more customizations
};
```

---

## Testing Checklist

### Voice Assistant
- [ ] Microphone permissions granted
- [ ] Voice commands recognized
- [ ] Actions triggered correctly
- [ ] Text fallback works
- [ ] Speech synthesis plays

### WhatsApp Alerts
- [ ] Backend server running
- [ ] Mock mode logs messages
- [ ] (Production) Twilio credentials valid
- [ ] (Production) Messages delivered
- [ ] Error handling works

### 3D Viewer
- [ ] Scene loads without errors
- [ ] Items color-coded correctly
- [ ] Rotation/zoom/pan smooth
- [ ] Item selection works
- [ ] Fallback renders if no WebGL

### ESG Dashboard
- [ ] Metrics calculated
- [ ] API data fetched
- [ ] Mock data fallback works
- [ ] Share functionality copies
- [ ] Detail modal opens

---

## Production Checklist

### Security
- [ ] Environment variables secured
- [ ] No credentials in code
- [ ] CORS configured properly
- [ ] Rate limiting implemented
- [ ] Input validation on all endpoints

### Performance
- [ ] Production builds optimized
- [ ] 3D assets optimized
- [ ] API responses cached
- [ ] Lazy loading implemented
- [ ] Bundle size acceptable

### Monitoring
- [ ] Error tracking (Sentry, etc.)
- [ ] API usage monitoring
- [ ] Twilio usage alerts
- [ ] Performance monitoring
- [ ] User analytics

### Documentation
- [ ] API endpoints documented
- [ ] Environment variables listed
- [ ] Deployment guide created
- [ ] User guide written
- [ ] Troubleshooting guide complete

---

## Need Help?

- **Voice Assistant:** Check browser console for Speech API errors
- **WhatsApp:** Check notification server logs (`npm start`)
- **3D Viewer:** Verify Three.js installation (`npm list three`)
- **ESG:** Check analytics API endpoint

**All components have extensive inline comments and fallback modes for easy debugging!**
