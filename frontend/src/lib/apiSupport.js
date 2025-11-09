/**
 * API Support Client for AIMS System & Support features
 * 
 * Configuration:
 *   Set VITE_BACKEND_URL in .env for production backend
 *   Set VITE_USE_MOCK_SUPPORT=true to force mock mode (useful for dev/demo)
 * 
 * Features:
 *   - Automatic fallback to mock data if backend unavailable
 *   - Session storage for mock data persistence
 *   - Full CRUD operations for settings, logs, backup/restore
 * 
 * Usage:
 *   import { getHealth, getLogs, getSettings, saveSettings, exportBackup, importBackup } from '@/lib/apiSupport';
 */

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
const USE_MOCK = import.meta.env.VITE_USE_MOCK_SUPPORT === 'true';

// Session storage keys
const STORAGE_KEYS = {
  SETTINGS: 'aims_mock_settings',
  LOGS: 'aims_mock_logs',
  BACKUP: 'aims_mock_backup',
};

// ============================================================================
// MOCK DATA GENERATORS
// ============================================================================

const generateMockLogs = (count = 100) => {
  const levels = ['info', 'warn', 'error'];
  const messages = [
    'Detection received for SKU A101',
    'Inventory updated: SKU B202 quantity changed from 45 to 43',
    'Purchase order PO-2025-001 created automatically',
    'Low stock alert triggered for SKU C303',
    'Vision service connection established',
    'Analytics engine processing batch job',
    'Database backup completed successfully',
    'User authentication successful',
    'API request rate limit warning',
    'System health check passed',
    'Camera feed refresh completed',
    'Restock recommendation generated for 12 items',
    'Failed to connect to external supplier API',
    'Webhook notification sent to ERP system',
    'Data export requested by admin user',
  ];
  
  const logs = [];
  const now = new Date();
  
  for (let i = 0; i < count; i++) {
    const timestamp = new Date(now - i * 60000 * Math.random() * 10); // Random within last few hours
    logs.push({
      id: `L${i + 1}`,
      level: levels[Math.floor(Math.random() * levels.length)],
      message: messages[Math.floor(Math.random() * messages.length)],
      ts: timestamp.toISOString(),
    });
  }
  
  // Sort by timestamp descending
  return logs.sort((a, b) => new Date(b.ts) - new Date(a.ts));
};

const getDefaultSettings = () => ({
  default_threshold: 10,
  auto_create_po: true,
  camera_refresh_seconds: 5,
  restock_policy: 'minmax',
});

const generateMockBackup = () => ({
  items: [
    { sku: 'A101', name: 'Product A', quantity: 45, threshold: 10, category: 'Electronics' },
    { sku: 'B202', name: 'Product B', quantity: 8, threshold: 15, category: 'Furniture' },
    { sku: 'C303', name: 'Product C', quantity: 120, threshold: 20, category: 'Office Supplies' },
  ],
  settings: getDefaultSettings(),
  pos: [
    { id: 'PO-2025-001', sku: 'B202', quantity: 50, status: 'pending', created: new Date().toISOString() },
  ],
});

// ============================================================================
// MOCK DATA MANAGEMENT
// ============================================================================

const getMockData = (key, generator) => {
  try {
    const stored = sessionStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }
    const data = generator();
    sessionStorage.setItem(key, JSON.stringify(data));
    return data;
  } catch (err) {
    console.warn('Session storage error, using in-memory data:', err);
    return generator();
  }
};

const setMockData = (key, data) => {
  try {
    sessionStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn('Session storage write error:', err);
  }
};

// ============================================================================
// HEALTH CHECK API
// ============================================================================

export const getHealth = async () => {
  if (USE_MOCK) {
    return mockGetHealth();
  }
  
  try {
    const response = await fetch(`${BACKEND_URL}/api/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (!response.ok) {
      throw new Error(`Health check failed: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.warn('Health API unavailable, using mock:', error.message);
    return mockGetHealth();
  }
};

const mockGetHealth = () => {
  // Simulate occasional service issues for demo
  const random = Math.random();
  return {
    ok: true,
    vision: random > 0.1 ? 'ok' : 'down',
    analytics: random > 0.05 ? 'ok' : 'down',
    backend: 'ok',
    timestamp: new Date().toISOString(),
  };
};

// ============================================================================
// LOGS API
// ============================================================================

export const getLogs = async ({ level = 'all', limit = 100 } = {}) => {
  if (USE_MOCK) {
    return mockGetLogs({ level, limit });
  }
  
  try {
    const params = new URLSearchParams();
    if (level && level !== 'all') params.append('level', level);
    if (limit) params.append('limit', limit);
    
    const response = await fetch(`${BACKEND_URL}/api/logs?${params.toString()}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (!response.ok) {
      throw new Error(`Logs fetch failed: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.warn('Logs API unavailable, using mock:', error.message);
    return mockGetLogs({ level, limit });
  }
};

const mockGetLogs = ({ level = 'all', limit = 100 }) => {
  let logs = getMockData(STORAGE_KEYS.LOGS, () => generateMockLogs(200));
  
  // Filter by level
  if (level && level !== 'all') {
    logs = logs.filter(log => log.level === level);
  }
  
  // Apply limit
  logs = logs.slice(0, limit);
  
  return { logs };
};

// Add a new log entry (for mock system)
export const addMockLog = (level, message) => {
  const logs = getMockData(STORAGE_KEYS.LOGS, () => generateMockLogs(200));
  const newLog = {
    id: `L${Date.now()}`,
    level,
    message,
    ts: new Date().toISOString(),
  };
  logs.unshift(newLog);
  setMockData(STORAGE_KEYS.LOGS, logs.slice(0, 500)); // Keep last 500 logs
};

// ============================================================================
// SETTINGS API
// ============================================================================

export const getSettings = async () => {
  if (USE_MOCK) {
    return mockGetSettings();
  }
  
  try {
    const response = await fetch(`${BACKEND_URL}/api/settings`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (!response.ok) {
      throw new Error(`Settings fetch failed: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.warn('Settings API unavailable, using mock:', error.message);
    return mockGetSettings();
  }
};

const mockGetSettings = () => {
  const settings = getMockData(STORAGE_KEYS.SETTINGS, getDefaultSettings);
  return { settings };
};

export const saveSettings = async (newSettings) => {
  if (USE_MOCK) {
    return mockSaveSettings(newSettings);
  }
  
  try {
    const response = await fetch(`${BACKEND_URL}/api/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSettings),
    });
    
    if (!response.ok) {
      throw new Error(`Settings save failed: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.warn('Settings API unavailable, using mock:', error.message);
    return mockSaveSettings(newSettings);
  }
};

const mockSaveSettings = (newSettings) => {
  const currentSettings = getMockData(STORAGE_KEYS.SETTINGS, getDefaultSettings);
  const updatedSettings = { ...currentSettings, ...newSettings };
  setMockData(STORAGE_KEYS.SETTINGS, updatedSettings);
  addMockLog('info', `Settings updated: ${Object.keys(newSettings).join(', ')}`);
  return { ok: true, settings: updatedSettings };
};

// Broadcast settings changes to other components (simple event emitter)
const settingsListeners = [];

export const onSettingsChange = (callback) => {
  settingsListeners.push(callback);
  return () => {
    const index = settingsListeners.indexOf(callback);
    if (index > -1) settingsListeners.splice(index, 1);
  };
};

export const notifySettingsChange = (settings) => {
  settingsListeners.forEach(callback => callback(settings));
};

// ============================================================================
// BACKUP & RESTORE API
// ============================================================================

export const exportBackup = async () => {
  if (USE_MOCK) {
    return mockExportBackup();
  }
  
  try {
    const response = await fetch(`${BACKEND_URL}/api/backup/export`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (!response.ok) {
      throw new Error(`Backup export failed: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.warn('Backup export API unavailable, using mock:', error.message);
    return mockExportBackup();
  }
};

const mockExportBackup = () => {
  const backup = getMockData(STORAGE_KEYS.BACKUP, generateMockBackup);
  const settings = getMockData(STORAGE_KEYS.SETTINGS, getDefaultSettings);
  
  return {
    ok: true,
    data: {
      ...backup,
      settings,
      exported_at: new Date().toISOString(),
      version: '1.0',
    },
  };
};

export const importBackup = async (backupData, dryRun = false) => {
  if (USE_MOCK) {
    return mockImportBackup(backupData, dryRun);
  }
  
  try {
    const response = await fetch(`${BACKEND_URL}/api/backup/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: backupData, dry_run: dryRun }),
    });
    
    if (!response.ok) {
      throw new Error(`Backup import failed: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.warn('Backup import API unavailable, using mock:', error.message);
    return mockImportBackup(backupData, dryRun);
  }
};

const mockImportBackup = (backupData, dryRun = false) => {
  // Validate backup structure
  if (!backupData.items || !Array.isArray(backupData.items)) {
    throw new Error('Invalid backup: missing items array');
  }
  
  if (!backupData.settings || typeof backupData.settings !== 'object') {
    throw new Error('Invalid backup: missing settings object');
  }
  
  const itemCount = backupData.items.length;
  const posCount = backupData.pos ? backupData.pos.length : 0;
  const totalCount = itemCount + posCount + 1; // +1 for settings
  
  if (!dryRun) {
    // Apply the backup
    setMockData(STORAGE_KEYS.BACKUP, {
      items: backupData.items,
      pos: backupData.pos || [],
    });
    setMockData(STORAGE_KEYS.SETTINGS, backupData.settings);
    addMockLog('info', `Backup imported: ${totalCount} records restored`);
    notifySettingsChange(backupData.settings);
  }
  
  return {
    ok: true,
    imported_count: totalCount,
    dry_run: dryRun,
    details: {
      items: itemCount,
      settings: 1,
      purchase_orders: posCount,
    },
  };
};

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

export const validateBackupFile = (data) => {
  const errors = [];
  
  if (!data || typeof data !== 'object') {
    errors.push('Backup file must be a valid JSON object');
    return { valid: false, errors };
  }
  
  if (!data.items || !Array.isArray(data.items)) {
    errors.push('Missing or invalid "items" array');
  }
  
  if (!data.settings || typeof data.settings !== 'object') {
    errors.push('Missing or invalid "settings" object');
  }
  
  if (data.items && Array.isArray(data.items)) {
    if (data.items.length === 0) {
      errors.push('Items array is empty');
    }
    // Check first item for required fields
    const firstItem = data.items[0];
    if (firstItem && (!firstItem.sku || !firstItem.name)) {
      errors.push('Items missing required fields (sku, name)');
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

export const downloadJSON = (data, filename) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const downloadCSV = (data, filename) => {
  const csv = data.map(row => Object.values(row).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// ============================================================================
// EXPORTS
// ============================================================================

export default {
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
  notifySettingsChange,
  addMockLog,
};
