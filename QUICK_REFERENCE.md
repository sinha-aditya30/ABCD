# 🎯 Advanced Features - Quick Reference Card

## Installation (1 minute)
```powershell
# Run automated setup
.\setup-advanced-features.ps1

# Or manually:
cd frontend
npm install three @react-three/fiber @react-three/drei

cd ../backend/server
npm install
```

## Start Servers
```powershell
# Terminal 1: Backend (required)
cd backend
python app.py
# → http://localhost:5000

# Terminal 2: Notifications (optional - mock mode OK)
cd backend/server
npm start
# → http://localhost:5001

# Terminal 3: Frontend (required)
cd frontend
npm run dev
# → http://localhost:5173
```

## Access Demo
```
http://localhost:5173/advanced-demo
```

---

## Component Import Examples

### Voice Assistant
```jsx
import VoiceAssistant from './components/VoiceAssistant';

<VoiceAssistant
  onShowLowStock={() => navigate('/low-stock')}
  onShowAnomalies={() => navigate('/alerts')}
  onCreatePO={(sku) => openModal(sku)}
  onShowESG={() => navigate('/esg')}
/>
```

**Voice Commands:**
- "Show low stock items"
- "Show anomalies"
- "Create PO for SKU A101"
- "What's my ESG impact"

### WhatsApp Alerts
```jsx
import WhatsAppAlerts from './components/WhatsAppAlerts';

<WhatsAppAlerts />
```

**Sends via:** Twilio (or mock mode)

### 3D Shelf Viewer
```jsx
import Shelf3DViewer from './components/Shelf3DViewer';

<Shelf3DViewer
  items={inventory}
  onSelectItem={handleSelect}
  onCreatePO={handlePO}
/>
```

**Controls:** Drag to rotate, scroll to zoom, right-click to pan

### ESG Impact Dashboard
```jsx
import ESGImpactCard from './components/ESGImpactCard';

<ESGImpactCard 
  analyticsData={data}
  showTrends
  showDetails
/>
```

**Metrics:** Waste, CO2, water, costs, jobs, score

---

## Configuration

### Twilio WhatsApp (Optional)
```env
# backend/server/.env
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
```

**Without config:** Runs in mock mode (logs to console)

### ESG Assumptions
```javascript
// frontend/src/utils/esgCalculator.js
export const ESG_CONFIG = {
  AVERAGE_PRODUCT_WEIGHT_KG: 0.5,
  CO2_EMISSION_FACTOR: 2.5,
  WATER_USAGE_FACTOR: 10,
  // ...customize for your industry
};
```

---

## API Endpoints

### Notification Server
```
POST /api/notify/whatsapp
Body: { to: "+1234567890", message: "...", template: "low_stock" }

POST /api/notify/sms
Body: { to: "+1234567890", message: "..." }

GET /api/notify/status
Returns: { configured: true/false, mock: true/false }
```

### Client Library
```javascript
import { sendWhatsApp } from './lib/notify';

await sendWhatsApp({
  to: '+1234567890',
  message: 'Low stock alert',
  template: 'low_stock'
});
```

---

## Files Generated

```
frontend/src/
├── components/
│   ├── VoiceAssistant.jsx        (378 lines)
│   ├── WhatsAppAlerts.jsx        (412 lines)
│   ├── Shelf3DViewer.jsx         (485 lines)
│   └── ESGImpactCard.jsx         (398 lines)
├── lib/
│   └── notify.js                 (215 lines)
├── utils/
│   └── esgCalculator.js          (365 lines)
└── pages/
    └── AdvancedDemoPage.jsx      (345 lines)

backend/server/
├── notify.js                     (285 lines)
├── package.json
└── .env.example

docs/
├── ADVANCED_FEATURES_README.md
├── ADVANCED_INTEGRATION_GUIDE.md
└── ADVANCED_FEATURES_SUMMARY.md
```

**Total: 3,900+ lines of code + documentation**

---

## Browser Support

| Feature | Browser Support | Fallback |
|---------|----------------|----------|
| 🎤 Voice | Chrome ✅ Edge ✅ Firefox ⚠️ Safari ⚠️ | Text input |
| 💬 WhatsApp | All browsers ✅ | Mock mode |
| 📦 3D Viewer | WebGL browsers ✅ | 2D SVG grid |
| 🌱 ESG | All browsers ✅ | None needed |

---

## Troubleshooting Quick Fixes

**Voice not working?**
- Check microphone permissions
- Use text input fallback
- Requires HTTPS (localhost OK)

**WhatsApp not sending?**
- Check `backend/server` is running
- Mock mode: Check console logs
- Production: Verify Twilio credentials

**3D scene not loading?**
- Verify Three.js installed: `npm list three`
- Check browser WebGL support
- Fallback: 2D view auto-loads

**ESG showing zeros?**
- Check backend running: `http://localhost:5000/api/analytics/summary`
- Fallback: Mock data auto-loads
- Verify data structure

---

## Quick Commands

```powershell
# Check installations
npm list three @react-three/fiber @react-three/drei

# Backend server logs
cd backend/server; npm start
# Watch console for "MOCK" or "PRODUCTION (Twilio)"

# Test notification endpoint
curl http://localhost:5001/api/notify/status

# View frontend build
cd frontend; npm run build

# Production build
npm run build
```

---

## Security Checklist

- [ ] `.env` in `.gitignore`
- [ ] No credentials in code
- [ ] HTTPS in production
- [ ] Rate limiting implemented
- [ ] Input validation active
- [ ] CORS configured
- [ ] Twilio webhooks verified
- [ ] API keys rotated

---

## Performance Tips

1. **Lazy load 3D viewer** - Use dynamic imports
2. **Paginate inventory** - Limit to 50 items in 3D
3. **Cache ESG calculations** - Store results temporarily
4. **Optimize 3D models** - Use low-poly meshes
5. **Enable production builds** - `npm run build`

---

## Next Steps

### Immediate
1. ✅ Install dependencies (`npm install`)
2. ✅ Start all servers
3. ✅ Test each feature
4. ✅ Customize for your data

### Integration
1. Add route to `AdvancedDemoPage`
2. Import components into dashboard
3. Connect to real inventory data
4. Configure ESG assumptions

### Production (Optional)
1. Set up Twilio account
2. Configure environment variables
3. Deploy notification server
4. Enable HTTPS
5. Set up monitoring

---

## Support Resources

📖 **Detailed Guides:**
- `ADVANCED_FEATURES_README.md` - Full setup
- `ADVANCED_INTEGRATION_GUIDE.md` - Code examples
- `ADVANCED_FEATURES_SUMMARY.md` - Overview

🔗 **External Docs:**
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [Twilio WhatsApp](https://www.twilio.com/docs/whatsapp)
- [Three.js](https://threejs.org/docs/)
- [react-three-fiber](https://docs.pmnd.rs/react-three-fiber/)

💬 **Inline Comments:**
All components have extensive documentation in source files

---

## Demo Tips

**Voice Assistant:**
- Clear speech, pause between commands
- Show text fallback option
- Demonstrate multiple commands

**WhatsApp:**
- Use mock mode for safety
- Show console logs for transparency
- Explain Twilio setup

**3D Viewer:**
- Let scene load fully
- Demonstrate all controls
- Show color status legend

**ESG Dashboard:**
- Explain calculation basis
- Show detailed breakdown
- Demonstrate share feature

---

## Cost Estimates

### Free Options (Development)
- Voice Assistant: **Free** (browser API)
- WhatsApp Mock: **Free** (console logs)
- 3D Viewer: **Free** (client-side)
- ESG Calculator: **Free** (local calculations)

### Twilio (Production)
- Free trial: **$15 credit**
- WhatsApp: **~$0.005/message**
- SMS: **~$0.0075/message**
- Monthly cost: **~$10-50** (for 2-10k messages)

---

## Quick Wins

✨ **Impress stakeholders:**
- Voice control demo
- Real-time WhatsApp notifications
- Interactive 3D warehouse view
- Sustainability impact metrics

🚀 **Technical highlights:**
- Progressive enhancement
- Graceful degradation
- Production-ready code
- Comprehensive documentation

💼 **Business value:**
- Improved efficiency (voice)
- Faster communication (WhatsApp)
- Better visualization (3D)
- ESG reporting (impact)

---

**Ready to go! Run `.\setup-advanced-features.ps1` to start** 🎉
