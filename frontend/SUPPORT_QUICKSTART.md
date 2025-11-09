# System & Support Dashboard - Quick Start Summary

## ✅ What Was Built

Complete **System & Support** feature set for AIMS Dashboard with:

### 📦 Components (7 files)
1. **SupportDashboard.jsx** - Main parent component with tabs
2. **HealthChecker.jsx** - Real-time system health monitoring  
3. **LoggingPanel.jsx** - System logs with filtering & export
4. **SettingsPanel.jsx** - Configuration management
5. **BackupRestore.jsx** - Data backup/restore with validation
6. **lib/apiSupport.js** - API client with mock fallback
7. **i18n/config.js** - English + Kannada translations

### 🎨 Features
- ✅ Real-time health checks (auto-polling every 10s)
- ✅ System logs with search, filtering, auto-refresh
- ✅ Settings management with validation
- ✅ Data backup/restore with preview & dry-run
- ✅ Bilingual support (English + ಕನ್ನಡ)
- ✅ Dark mode support
- ✅ Mock mode for offline development
- ✅ Toast notifications
- ✅ Responsive design

---

## 🚀 3-Step Integration

### Step 1: Install Dependencies
```bash
npm install react-toastify
```

### Step 2: Configure Environment
```bash
# Create .env file (use .env.example as template)
VITE_BACKEND_URL=http://localhost:5000
VITE_USE_MOCK_SUPPORT=true  # Set true for demo/dev
```

### Step 3: Wrap Your App
```tsx
// In src/main.tsx or src/App.tsx
import { LanguageProvider } from '@/i18n/config';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function App() {
  return (
    <LanguageProvider>
      {/* Your app content */}
      <ToastContainer />
    </LanguageProvider>
  );
}
```

### Step 4: Use the Dashboard
```tsx
import SupportDashboard from '@/components/SupportDashboard';

<SupportDashboard />
```

---

## 📋 Backend API Endpoints (Optional)

If backend is unavailable, system automatically uses mock data.

```
GET  /api/health                  # System health status
GET  /api/logs?level=&limit=      # Fetch logs
GET  /api/settings                # Get settings
PUT  /api/settings                # Update settings
GET  /api/backup/export           # Export backup
POST /api/backup/import           # Import backup
```

See `SUPPORT_INTEGRATION_GUIDE.md` for detailed API contracts.

---

## 📁 File Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── SupportDashboard.jsx      # Main component ⭐
│   │   ├── HealthChecker.jsx         # Health monitoring
│   │   ├── LoggingPanel.jsx          # Logs viewer
│   │   ├── SettingsPanel.jsx         # Settings config
│   │   └── BackupRestore.jsx         # Backup/restore
│   ├── lib/
│   │   └── apiSupport.js             # API client + mock
│   └── i18n/
│       └── config.js                 # Translations
├── .env.example                      # Config template
├── SUPPORT_INTEGRATION_GUIDE.md      # Full documentation
└── SUPPORT_INTEGRATION_EXAMPLES.jsx  # Usage examples
```

---

## 🎯 Key Features Explained

### 1. Health Checker
- Polls `/api/health` every 10 seconds
- Shows color-coded status for Vision, Analytics, Backend
- Manual refresh button
- Toast alerts on service failures

### 2. Logging Panel
- Filter: All / Info / Warn / Error
- Search: Text search in messages
- Auto-refresh: Off / 5s / 30s / 1m
- Export: JSON or CSV download
- Limit: 50 / 100 / 200 / 500 logs

### 3. Settings Panel
- Default restock threshold (number)
- Auto-create PO (toggle)
- Camera refresh interval (seconds)
- Restock policy (MinMax / EOQ / Custom)
- Reset to defaults with confirmation
- Broadcasts changes to other components

### 4. Backup & Restore
- Export: Downloads timestamped JSON
- Import: File upload with validation
- Preview: Shows statistics before import
- Dry run: Validate without applying
- Warnings: Alerts before overwrite

### 5. Language Support
- English (default)
- Kannada (ಕನ್ನಡ)
- Persists in localStorage
- Instant UI updates

---

## 🔧 Mock Mode

**Automatic activation when:**
- `VITE_USE_MOCK_SUPPORT=true` in .env
- Backend API unreachable

**Features:**
- Session storage persistence
- Realistic generated data
- Full interactivity
- No backend required

**Perfect for:**
- Development without backend
- Demos and presentations
- Testing UI changes
- Offline work

---

## 📖 Documentation Files

1. **SUPPORT_INTEGRATION_GUIDE.md** (Comprehensive)
   - Full API documentation
   - Troubleshooting guide
   - Performance tips
   - Security considerations

2. **SUPPORT_INTEGRATION_EXAMPLES.jsx** (Code Examples)
   - 4 integration methods
   - Routing examples
   - Tab-based navigation
   - Custom layouts

3. **.env.example** (Configuration Template)
   - Environment variables
   - Configuration options
   - Usage examples

---

## 🧪 Testing Checklist

- [ ] Health status displays and updates
- [ ] Logs load and filter correctly
- [ ] Settings save and validate
- [ ] Export backup downloads JSON
- [ ] Import backup validates and previews
- [ ] Language switches between EN/KN
- [ ] Toast notifications appear
- [ ] Dark mode works correctly
- [ ] Mock mode activates when needed
- [ ] All buttons and interactions work

---

## 🎨 Customization Options

### Change colors:
Edit Tailwind classes in components (e.g., `bg-blue-600` → `bg-purple-600`)

### Adjust polling:
```javascript
// In HealthChecker.jsx
const POLL_INTERVAL = 30000; // 30 seconds
```

### Add translations:
```javascript
// In i18n/config.js
const translations = {
  en: { /* ... */ },
  kn: { /* ... */ },
  hi: { /* Add Hindi */ }
};
```

### Custom styling:
All components use Tailwind CSS - override in your app's CSS

---

## 💡 Usage Examples

### As separate page:
```tsx
<Route path="/support" element={<SupportDashboard />} />
```

### As dashboard tab:
```tsx
{activeTab === 'support' && <SupportDashboard />}
```

### Individual components:
```tsx
<HealthChecker />
<SettingsPanel />
```

See `SUPPORT_INTEGRATION_EXAMPLES.jsx` for full code examples.

---

## 🐛 Common Issues

**Problem:** Toast notifications not showing  
**Solution:** Add `<ToastContainer />` to your app

**Problem:** Translation keys showing  
**Solution:** Wrap app with `<LanguageProvider>`

**Problem:** Backend connection fails  
**Solution:** Check `VITE_BACKEND_URL` or enable mock mode

**Problem:** Components not styled  
**Solution:** Ensure Tailwind CSS is configured

See `SUPPORT_INTEGRATION_GUIDE.md` for detailed troubleshooting.

---

## 📊 Component Dependencies

```
SupportDashboard
├── HealthChecker
│   └── apiSupport.js
├── LoggingPanel
│   └── apiSupport.js
├── SettingsPanel
│   └── apiSupport.js
└── BackupRestore
    └── apiSupport.js

All components:
├── i18n/config.js
├── react-toastify
└── Tailwind CSS
```

---

## 🚀 Next Steps

1. **Test with mock mode** (set `VITE_USE_MOCK_SUPPORT=true`)
2. **Integrate into your app** (see examples)
3. **Customize as needed** (colors, labels, etc.)
4. **Implement backend APIs** (optional, see guide)
5. **Deploy to production** (update VITE_BACKEND_URL)

---

## 📞 Support Resources

- **Full Guide:** `SUPPORT_INTEGRATION_GUIDE.md`
- **Code Examples:** `SUPPORT_INTEGRATION_EXAMPLES.jsx`
- **Config Template:** `.env.example`
- **Component Docs:** Comments in each `.jsx` file

---

**🎉 You're ready to go! Start with mock mode enabled for immediate testing.**

```bash
# Quick start
echo "VITE_USE_MOCK_SUPPORT=true" > .env
npm install react-toastify
# Then import and use <SupportDashboard />
```

---

**Built for AIMS Dashboard** | Modern, Responsive, Production-Ready
