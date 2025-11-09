# Advanced Features - Setup & Configuration

This document explains how to set up and use the advanced "wow factor" features of AIMS:

1. **Voice Assistant** - Voice commands for hands-free operation
2. **WhatsApp Alerts** - Real-time notifications via Twilio
3. **3D Shelf Visualization** - Interactive inventory viewer
4. **ESG Impact Dashboard** - Sustainability metrics

---

## 🎤 Voice Assistant

### Features
- Voice command recognition using Web Speech API
- Hands-free navigation and actions
- Text input fallback for unsupported browsers
- Supports commands like:
  - "Show low stock items"
  - "Show anomalies"
  - "Create PO for SKU A101"
  - "What's my ESG impact"

### Setup
**No setup required!** The Voice Assistant uses browser-native Web Speech API.

### Browser Support
- Chrome/Edge: Full support
- Firefox: Limited support
- Safari: iOS 14.5+ for speech recognition
- Fallback: Text input for all browsers

### Usage
```jsx
import VoiceAssistant from './components/VoiceAssistant';

<VoiceAssistant
  onShowLowStock={() => navigate('/low-stock')}
  onShowAnomalies={() => navigate('/alerts')}
  onCreatePO={(sku) => openPOModal(sku)}
  onShowESG={() => navigate('/esg')}
/>
```

---

## 💬 WhatsApp Alerts (Twilio)

### Features
- Send WhatsApp messages to suppliers and staff
- Predefined message templates
- Mock mode for development (no Twilio required)
- Automatic fallback if Twilio not configured

### Setup for Production (with Twilio)

#### 1. Install Dependencies
```powershell
cd backend
npm install express twilio cors dotenv
```

#### 2. Get Twilio Credentials
1. Sign up at [twilio.com](https://www.twilio.com)
2. Get your Account SID and Auth Token from dashboard
3. Enable WhatsApp Sandbox or request production WhatsApp number
4. Note your WhatsApp-enabled phone number (format: `whatsapp:+14155238886`)

#### 3. Configure Environment Variables
Create `backend/.env`:
```env
# Twilio Configuration
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886

# Optional: SMS support
TWILIO_SMS_FROM=+1234567890

# Server Port
NOTIFY_PORT=5001
```

**⚠️ SECURITY WARNING:**
- Never commit `.env` files to git
- Add `.env` to `.gitignore`
- Use secret management in production

#### 4. Start Notification Server
```powershell
cd backend
node server/notify.js
```

You should see:
```
🚀 Notification Server running on http://localhost:5001
   Mode: PRODUCTION (Twilio)

📡 Endpoints:
   POST http://localhost:5001/api/notify/whatsapp
   POST http://localhost:5001/api/notify/sms
   GET  http://localhost:5001/api/notify/status
```

### Development Mode (Mock - No Twilio)

If you don't set environment variables, the server runs in **MOCK mode**:
- Messages are logged to console
- Returns successful mock responses
- Perfect for development and testing

To run in mock mode:
```powershell
cd backend
node server/notify.js
```

You'll see:
```
⚠️  Twilio not configured. Running in MOCK mode.
   Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_WHATSAPP_FROM to enable.
```

### Usage

#### Frontend (React)
```jsx
import WhatsAppAlerts from './components/WhatsAppAlerts';

<WhatsAppAlerts 
  inventory={inventoryData}
  purchaseOrders={poData}
/>
```

#### API Call Example
```javascript
import { sendWhatsApp } from './lib/notify';

await sendWhatsApp({
  to: '+1234567890',
  message: '⚠️ Low Stock Alert\n\nSKU: A101\nQuantity: 5 units',
  template: 'low_stock',
  metadata: { sku: 'A101' }
});
```

#### Server Integration
```javascript
// Integrate into your Express app
const notifyApp = require('./server/notify');
app.use(notifyApp);

// Or use in your routes
app.post('/api/po/:poId/approve', async (req, res) => {
  // ... approve PO logic
  
  // Send WhatsApp notification
  await sendWhatsAppNotification(supplierPhone, message);
});
```

### Message Templates
Predefined templates available:
- `low_stock` - Low inventory alerts
- `po_approved` - Purchase order confirmations
- `anomaly_detected` - Unusual pattern alerts
- `restock_reminder` - Reorder recommendations
- `custom` - Freeform messages

---

## 📦 3D Shelf Visualization

### Features
- Interactive 3D inventory visualization using Three.js
- Color-coded by stock status (green/orange/red)
- Rotate, zoom, pan controls
- Click items for details
- Automatic fallback to 2D SVG if WebGL unavailable

### Setup

#### 1. Install Dependencies
```powershell
cd frontend
npm install three @react-three/fiber @react-three/drei
```

#### 2. Verify Installation
```powershell
npm list three @react-three/fiber @react-three/drei
```

### Usage
```jsx
import Shelf3DViewer from './components/Shelf3DViewer';

<Shelf3DViewer
  items={[
    { sku: 'A101', name: 'Product A', quantity: 50, threshold: 100 },
    { sku: 'B202', name: 'Product B', quantity: 150, threshold: 100 },
  ]}
  onSelectItem={(item) => console.log('Selected:', item)}
  onCreatePO={(sku) => openPOModal(sku)}
/>
```

### Browser Support
- Modern browsers with WebGL support
- Automatic fallback to 2D SVG grid
- Mobile-friendly touch controls

### Performance Tips
- Limit to ~50 items for smooth performance
- Use pagination for larger inventories
- Adjust quality settings for older devices

---

## 🌱 ESG Impact Dashboard

### Features
- Environmental impact metrics (waste, CO2, water)
- Economic savings calculations
- Social impact tracking
- Configurable assumptions
- Shareable summaries

### Setup
**No additional setup required!** Works with existing analytics data.

### Configuration
Edit `frontend/src/utils/esgCalculator.js`:

```javascript
export const ESG_CONFIG = {
  AVERAGE_PRODUCT_WEIGHT_KG: 0.5,      // Adjust for your products
  CO2_EMISSION_FACTOR: 2.5,            // kg CO2e per kg waste
  WATER_USAGE_FACTOR: 10,              // L per kg product
  AVERAGE_PRODUCT_VALUE_USD: 10,       // Average item value
  WASTE_DISPOSAL_COST_PER_KG: 2,       // Cost per kg
};
```

### Usage
```jsx
import ESGImpactCard from './components/ESGImpactCard';

<ESGImpactCard 
  analyticsData={{
    totalInventory: 500,
    overstockItems: 25,
    understockPrevented: 15,
    reorderOptimizations: 8,
  }}
  showTrends
  showDetails
/>
```

### Metrics Calculated
- **Environmental:** Waste avoided, CO2 emissions, water saved
- **Economic:** Cost savings, revenue protected, ROI
- **Social:** Jobs supported, community investment
- **Efficiency:** Overall score (0-100)

---

## 🚀 Running the Complete Demo

### 1. Start Backend (with mock notifications)
```powershell
cd backend
python app.py
```

### 2. Start Notification Server (optional)
```powershell
cd backend
node server/notify.js
```

### 3. Start Frontend
```powershell
cd frontend
npm run dev
```

### 4. Access Demo Page
Navigate to: `http://localhost:5173/advanced-demo`

---

## 📱 Production Deployment

### Environment Variables Checklist

**Backend (.env):**
```env
# Required
FLASK_ENV=production
DATABASE_URL=your_db_url

# Optional (Twilio)
TWILIO_ACCOUNT_SID=...
TWILIO_AUTH_TOKEN=...
TWILIO_WHATSAPP_FROM=...
```

**Frontend (.env.production):**
```env
VITE_API_URL=https://your-api.com
```

### Security Considerations
1. ✅ Never commit credentials
2. ✅ Use HTTPS in production
3. ✅ Implement rate limiting for WhatsApp API
4. ✅ Validate all inputs server-side
5. ✅ Use proper authentication/authorization
6. ✅ Set up CORS properly
7. ✅ Monitor API usage (Twilio costs)

### Performance Optimization
1. Enable production builds
2. Use CDN for static assets
3. Implement caching
4. Optimize 3D models for web
5. Lazy load heavy components

---

## 🐛 Troubleshooting

### Voice Assistant Not Working
- **Check browser support:** Chrome/Edge work best
- **Microphone permissions:** Allow in browser settings
- **HTTPS required:** Speech API requires secure context (localhost is OK)
- **Fallback:** Use text input if voice fails

### WhatsApp Messages Not Sending
- **Check logs:** Look for Twilio errors in console
- **Verify credentials:** Double-check Account SID and Auth Token
- **Phone format:** Must be E.164 format (+1234567890)
- **WhatsApp sandbox:** Opt-in required for sandbox testing
- **Mock mode:** If no credentials, system falls back to mock

### 3D Viewer Not Loading
- **WebGL support:** Check browser compatibility
- **Console errors:** Look for Three.js errors
- **Fallback:** 2D SVG should load automatically
- **Dependencies:** Verify `npm install` completed

### ESG Metrics Showing Zero
- **Analytics data:** Check if backend is running
- **API endpoint:** Verify `/api/analytics/summary` works
- **Mock data:** Component uses mock if API fails
- **Configuration:** Check ESG_CONFIG values

---

## 📚 Additional Resources

- [Web Speech API Docs](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [Twilio WhatsApp Quickstart](https://www.twilio.com/docs/whatsapp/quickstart)
- [Three.js Documentation](https://threejs.org/docs/)
- [react-three-fiber Guide](https://docs.pmnd.rs/react-three-fiber/)

---

## 💡 Tips for Demos

1. **Voice Assistant:**
   - Speak clearly and pause between commands
   - Have text fallback ready for presentations
   - Prepare a list of example commands

2. **WhatsApp Alerts:**
   - Use mock mode for safe demos
   - Show console logs for transparency
   - Have Twilio dashboard open if using production

3. **3D Viewer:**
   - Let it load fully before interacting
   - Demonstrate rotation, zoom, selection
   - Show color-coding explanation

4. **ESG Dashboard:**
   - Explain calculation methodology
   - Show detailed breakdown modal
   - Demonstrate share functionality

---

## 🎯 Next Steps

- [ ] Configure Twilio for production WhatsApp
- [ ] Customize ESG calculation factors for your industry
- [ ] Add more voice commands
- [ ] Integrate 3D viewer with live inventory data
- [ ] Set up automated WhatsApp alerts for low stock
- [ ] Create custom ESG reports
- [ ] Add internationalization for voice commands

---

**Need Help?** Check the component source files for detailed inline comments and examples.
