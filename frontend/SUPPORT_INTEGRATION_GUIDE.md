# AIMS System & Support Dashboard - Integration Guide

## 📋 Overview

Complete implementation of System & Support features for the AIMS (AI Inventory Management System) dashboard with:
- **Health Monitoring**: Real-time system health checks with auto-polling
- **Logging**: System logs with filtering, search, and export capabilities
- **Settings**: Configurable system parameters with validation
- **Backup/Restore**: Data export/import with preview and validation
- **i18n Support**: English and Kannada translations

---

## 📁 Files Generated

### Core Components
- `src/components/SupportDashboard.jsx` - Main parent component with tabs and language switcher
- `src/components/HealthChecker.jsx` - System health monitoring
- `src/components/LoggingPanel.jsx` - System logs viewer
- `src/components/SettingsPanel.jsx` - Settings configuration
- `src/components/BackupRestore.jsx` - Data backup and restore

### Libraries & Utilities
- `src/lib/apiSupport.js` - API client with mock fallback
- `src/i18n/config.js` - i18n configuration with translations

---

## 🚀 Quick Start

### 1. Install Dependencies

Ensure you have these packages installed:

```bash
npm install react-toastify
# or
yarn add react-toastify
```

### 2. Configure Environment Variables

Create or update `.env` file in your project root:

```env
# Backend API URL (optional - defaults to http://localhost:5000)
VITE_BACKEND_URL=http://localhost:5000

# Force mock mode even if backend is available (optional)
VITE_USE_MOCK_SUPPORT=true
```

### 3. Set Up Toast Notifications

In your `src/main.tsx` or `src/App.tsx`:

```tsx
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { LanguageProvider } from '@/i18n/config';

function App() {
  return (
    <LanguageProvider>
      <YourAppContent />
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </LanguageProvider>
  );
}
```

### 4. Use the Dashboard

```tsx
import SupportDashboard from '@/components/SupportDashboard';

function YourPage() {
  return <SupportDashboard />;
}
```

---

## 🔧 Backend API Integration

### Expected Endpoints

The system expects the following backend endpoints. If unavailable, it automatically falls back to mock data.

#### 1. Health Check
```
GET /api/health
Response:
{
  "ok": true,
  "vision": "ok" | "down",
  "analytics": "ok" | "down",
  "backend": "ok" | "down",
  "timestamp": "2025-11-09T12:00:00Z"
}
```

#### 2. Get Logs
```
GET /api/logs?level=info|warn|error&limit=100
Response:
{
  "logs": [
    {
      "id": "L1",
      "level": "info" | "warn" | "error",
      "message": "Detection received for SKU A101",
      "ts": "2025-11-09T10:00:00Z"
    }
  ]
}
```

#### 3. Get Settings
```
GET /api/settings
Response:
{
  "settings": {
    "default_threshold": 10,
    "auto_create_po": true,
    "camera_refresh_seconds": 5,
    "restock_policy": "minmax" | "eoq" | "custom"
  }
}
```

#### 4. Update Settings
```
PUT /api/settings
Body:
{
  "default_threshold": 15,
  "auto_create_po": false,
  "camera_refresh_seconds": 10,
  "restock_policy": "eoq"
}
Response:
{
  "ok": true,
  "settings": { /* updated settings */ }
}
```

#### 5. Export Backup
```
GET /api/backup/export
Response:
{
  "ok": true,
  "data": {
    "items": [ /* inventory items */ ],
    "settings": { /* system settings */ },
    "pos": [ /* purchase orders */ ],
    "exported_at": "2025-11-09T12:00:00Z",
    "version": "1.0"
  }
}
```

#### 6. Import Backup
```
POST /api/backup/import
Body:
{
  "data": {
    "items": [ /* inventory items */ ],
    "settings": { /* system settings */ },
    "pos": [ /* purchase orders */ ]
  },
  "dry_run": false
}
Response:
{
  "ok": true,
  "imported_count": 123,
  "dry_run": false,
  "details": {
    "items": 120,
    "settings": 1,
    "purchase_orders": 2
  }
}
```

---

## 🎨 Features & Usage

### Health Checker
- **Auto-polling**: Checks health every 10 seconds
- **Manual refresh**: "Check Now" button for immediate check
- **Visual indicators**: Color-coded status dots (green = ok, red = down)
- **Notifications**: Toast alerts when services go down
- **Last checked**: Displays relative time since last check

### Logging Panel
- **Filtering**: Filter by log level (All, Info, Warn, Error)
- **Search**: Text search within log messages
- **Auto-refresh**: Configurable intervals (off, 5s, 30s, 1m)
- **Export**: Download logs as JSON or CSV
- **Limit control**: Show last 50, 100, 200, or 500 logs
- **Real-time updates**: Silent background refresh when auto-refresh enabled

### Settings Panel
- **Validation**: Client-side validation for positive integers
- **Reset to defaults**: Confirmation dialog before reset
- **Change detection**: Save button only enabled when changes made
- **Settings broadcast**: Notifies other components of settings changes
- **Configurable options**:
  - Default restock threshold
  - Auto-create purchase orders (toggle)
  - Camera refresh interval (seconds)
  - Restock policy (MinMax, EOQ, Custom)

### Backup & Restore
- **Export**: Downloads JSON backup with timestamp
- **Import**: File upload with validation
- **Preview**: Shows statistics before import
- **Dry run**: Validate backup without applying
- **Validation**: Checks JSON structure and required fields
- **Warning**: Alerts user about data overwrite

### Language Support
- **Languages**: English and Kannada (ಕನ್ನಡ)
- **Persistence**: Language preference saved in localStorage
- **Real-time switching**: Instant UI update on language change
- **Fallback**: Falls back to English if translation missing

---

## 🔄 Mock Mode

### Automatic Activation
Mock mode activates when:
1. `VITE_USE_MOCK_SUPPORT=true` in `.env`
2. Backend API is unreachable or returns errors

### Mock Data Features
- **Session storage**: Data persists during browser session
- **Realistic data**: Generated logs, settings, and inventory items
- **Interactive**: Changes reflect immediately in UI
- **No backend required**: Full functionality without server

### Mock Data Structure
```javascript
// Settings
{
  default_threshold: 10,
  auto_create_po: true,
  camera_refresh_seconds: 5,
  restock_policy: 'minmax'
}

// Logs (generated 100-200 items)
{
  id: 'L1',
  level: 'info',
  message: 'Detection received for SKU A101',
  ts: '2025-11-09T10:00:00Z'
}

// Backup
{
  items: [ /* inventory items */ ],
  settings: { /* settings */ },
  pos: [ /* purchase orders */ ]
}
```

---

## 🎯 Component Props & API

### SupportDashboard
```jsx
<SupportDashboard />
// No props - self-contained with internal state
```

### Individual Components (if using separately)
```jsx
import { LanguageProvider } from '@/i18n/config';

<LanguageProvider>
  <HealthChecker />
  <LoggingPanel />
  <SettingsPanel />
  <BackupRestore />
</LanguageProvider>
```

### API Functions (lib/apiSupport.js)
```javascript
// Import functions
import {
  getHealth,
  getLogs,
  getSettings,
  saveSettings,
  exportBackup,
  importBackup,
  validateBackupFile,
  downloadJSON,
  downloadCSV,
  onSettingsChange,
  notifySettingsChange
} from '@/lib/apiSupport';

// Usage examples
const health = await getHealth();
const logs = await getLogs({ level: 'error', limit: 50 });
const settings = await getSettings();
await saveSettings({ default_threshold: 15 });
const backup = await exportBackup();
await importBackup(backupData, false);

// Listen to settings changes
const unsubscribe = onSettingsChange((newSettings) => {
  console.log('Settings updated:', newSettings);
});
// Later: unsubscribe();
```

### i18n Functions (i18n/config.js)
```javascript
import { useTranslation } from '@/i18n/config';

function MyComponent() {
  const { t, language, setLanguage } = useTranslation();
  
  return (
    <>
      <p>{t('health.title')}</p>
      <p>{t('backup.import.success', { count: 123 })}</p>
      <button onClick={() => setLanguage('kn')}>Switch to Kannada</button>
    </>
  );
}
```

---

## 🎨 Styling & Theming

### Dark Mode Support
All components support dark mode via Tailwind CSS dark classes:
- Automatically responds to system theme
- Or control via your app's theme provider

### Customization
Components use Tailwind CSS. To customize:

```css
/* In your global CSS or tailwind.config.js */
@layer components {
  .custom-panel {
    @apply bg-purple-50 dark:bg-purple-900/20;
  }
}
```

---

## 🐛 Troubleshooting

### Issue: Components not rendering
**Solution**: Ensure LanguageProvider wraps your app
```tsx
<LanguageProvider>
  <App />
</LanguageProvider>
```

### Issue: Toast notifications not showing
**Solution**: Add ToastContainer to your app
```tsx
import { ToastContainer } from 'react-toastify';
<ToastContainer />
```

### Issue: Backend API not connecting
**Solution**: Check VITE_BACKEND_URL in .env and verify backend is running
```bash
# Test backend manually
curl http://localhost:5000/api/health
```

### Issue: Mock data not persisting
**Solution**: Check browser's session storage limit (usually 5-10MB)
```javascript
// Clear session storage if needed
sessionStorage.clear();
```

### Issue: Translation keys showing instead of text
**Solution**: Ensure LanguageProvider is wrapping component
```tsx
// Correct:
<LanguageProvider>
  <SupportDashboard />
</LanguageProvider>

// Wrong:
<SupportDashboard /> // No provider!
```

---

## 📊 Performance Considerations

### Polling Intervals
- Health check: Every 10 seconds (configurable in HealthChecker.jsx)
- Logs auto-refresh: User-configurable (off, 5s, 30s, 1m)

### Optimization Tips
1. **Reduce polling frequency** for production:
   ```javascript
   const POLL_INTERVAL = 30000; // 30 seconds instead of 10
   ```

2. **Limit log count** for large datasets:
   ```javascript
   const [limit, setLimit] = useState(100); // Default to 100
   ```

3. **Debounce search input**:
   ```javascript
   const debouncedSearch = useMemo(
     () => debounce((value) => setSearchQuery(value), 300),
     []
   );
   ```

---

## 🧪 Testing

### Manual Testing Checklist

#### Health Checker
- [ ] Health status displays correctly
- [ ] Manual refresh works
- [ ] Auto-polling updates every 10s
- [ ] Toast notifications for down services
- [ ] Last checked time updates

#### Logging Panel
- [ ] Logs display in reverse chronological order
- [ ] Level filter works (All, Info, Warn, Error)
- [ ] Search finds matching logs
- [ ] Auto-refresh works at selected intervals
- [ ] Export JSON downloads correctly
- [ ] Export CSV formats properly

#### Settings Panel
- [ ] Current settings load correctly
- [ ] Input validation works
- [ ] Save button disabled when no changes
- [ ] Reset to defaults asks for confirmation
- [ ] Success toast shows after save

#### Backup & Restore
- [ ] Export downloads JSON file with timestamp
- [ ] Import validates file format
- [ ] Preview shows correct statistics
- [ ] Dry run validates without applying
- [ ] Import overwrites data correctly
- [ ] Invalid files show error messages

#### Language Switcher
- [ ] Language switches between EN and KN
- [ ] All UI text updates immediately
- [ ] Language preference persists on reload

---

## 🔐 Security Considerations

1. **File Upload**: Only accepts `.json` files
2. **Validation**: Client-side validation before import
3. **Confirmation**: Warns user before overwriting data
4. **Dry Run**: Test imports before applying
5. **CORS**: Ensure backend allows requests from your domain

---

## 📝 Adding New Translations

To add a new language:

1. Edit `src/i18n/config.js`:
```javascript
const translations = {
  en: { /* existing */ },
  kn: { /* existing */ },
  hi: { // New language: Hindi
    common: {
      loading: 'लोड हो रहा है...',
      // ... more translations
    }
  }
};
```

2. Update language selector:
```jsx
<option value="hi">हिन्दी (Hindi)</option>
```

---

## 🚀 Future Enhancements

Potential improvements:
- [ ] Real-time WebSocket updates for logs
- [ ] Advanced log filtering (date range, regex)
- [ ] Settings history and rollback
- [ ] Scheduled automatic backups
- [ ] Backup encryption
- [ ] Multi-user access control
- [ ] Audit trail for settings changes
- [ ] Custom theme picker
- [ ] Export settings as code snippets
- [ ] Integration with external logging services

---

## 📞 Support

For issues or questions:
1. Check the Troubleshooting section above
2. Review backend API endpoints match expected format
3. Verify all dependencies are installed
4. Check browser console for errors
5. Test with mock mode enabled first

---

## 📄 License

This component system is part of the AIMS Dashboard project.

---

**Built with ❤️ for AI Inventory Management System (AIMS)**
