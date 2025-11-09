/**
 * i18n Configuration for AIMS Dashboard
 * Supports English (en) and Kannada (kn)
 * 
 * Usage:
 *   import { useTranslation } from '@/i18n/config';
 *   const { t, language, setLanguage } = useTranslation();
 *   <span>{t('system.health.title')}</span>
 */

import { createContext, useContext, useState, useEffect } from 'react';

// Translation strings
const translations = {
  en: {
    // Common
    common: {
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      save: 'Save',
      cancel: 'Cancel',
      confirm: 'Confirm',
      reset: 'Reset',
      download: 'Download',
      upload: 'Upload',
      close: 'Close',
      retry: 'Retry',
      all: 'All',
      search: 'Search',
      filter: 'Filter',
    },
    
    // System & Support Dashboard
    support: {
      title: 'System & Support',
      subtitle: 'Monitor system health, configure settings, and manage data',
    },
    
    // Health Checker
    health: {
      title: 'System Health',
      subtitle: 'Real-time status of all services',
      vision: 'Vision Service',
      analytics: 'Analytics Engine',
      backend: 'Backend API',
      status: {
        ok: 'Operational',
        down: 'Down',
        unknown: 'Unknown',
      },
      lastChecked: 'Last checked',
      checkNow: 'Check Now',
      allSystemsOperational: 'All systems operational',
      systemsDown: 'system(s) experiencing issues',
      checkingHealth: 'Checking health...',
    },
    
    // Logging Panel
    logs: {
      title: 'System Logs',
      subtitle: 'View and filter system activity logs',
      level: 'Level',
      timestamp: 'Timestamp',
      message: 'Message',
      levels: {
        all: 'All Levels',
        info: 'Info',
        warn: 'Warning',
        error: 'Error',
      },
      autoRefresh: 'Auto-refresh',
      refreshOptions: {
        off: 'Off',
        '5s': 'Every 5s',
        '30s': 'Every 30s',
        '1m': 'Every 1 min',
      },
      downloadLogs: 'Download All Logs',
      exportVisible: 'Export Visible Logs',
      noLogs: 'No logs found',
      searchPlaceholder: 'Search logs...',
      limit: 'Show last',
      limitOptions: {
        '50': '50 logs',
        '100': '100 logs',
        '200': '200 logs',
        '500': '500 logs',
      },
    },
    
    // Settings Panel
    settings: {
      title: 'System Settings',
      subtitle: 'Configure inventory and system behavior',
      defaultThreshold: 'Default Restock Threshold',
      defaultThresholdDesc: 'Minimum quantity before restock alert',
      autoCreatePO: 'Auto-create Purchase Orders',
      autoCreatePODesc: 'Automatically generate POs when stock falls below threshold',
      cameraRefresh: 'Camera Refresh Interval (seconds)',
      cameraRefreshDesc: 'How often to refresh vision detection feed',
      restockPolicy: 'Restock Policy',
      restockPolicyDesc: 'Method for calculating restock quantities',
      policies: {
        minmax: 'Min-Max (Fixed Quantities)',
        eoq: 'Economic Order Quantity',
        custom: 'Custom Algorithm',
      },
      resetToDefaults: 'Reset to Defaults',
      saveSettings: 'Save Settings',
      settingsSaved: 'Settings saved successfully',
      settingsSaveFailed: 'Failed to save settings',
      confirmReset: 'Are you sure you want to reset all settings to defaults?',
      validationError: 'Please enter valid positive numbers',
    },
    
    // Backup & Restore
    backup: {
      title: 'Data Backup & Restore',
      subtitle: 'Export and import inventory data',
      export: {
        title: 'Export Data',
        button: 'Export Backup',
        description: 'Download a complete backup of inventory, settings, and purchase orders',
        success: 'Backup exported successfully',
        failed: 'Failed to export backup',
      },
      import: {
        title: 'Import Data',
        button: 'Import Backup',
        selectFile: 'Select Backup File',
        description: 'Upload a backup file to restore data',
        preview: 'Preview Import',
        confirmImport: 'Confirm Import',
        dryRun: 'Dry Run (validate only)',
        success: 'Imported {count} records successfully',
        failed: 'Failed to import backup',
        invalidFile: 'Invalid backup file format',
        previewTitle: 'Import Preview',
        previewDesc: 'This backup contains:',
        items: '{count} inventory items',
        settings: 'System settings',
        orders: '{count} purchase orders',
        warningOverwrite: '⚠️ This will overwrite existing data. Please confirm.',
      },
    },
    
    // Language
    language: {
      label: 'Language',
      english: 'English',
      kannada: 'ಕನ್ನಡ (Kannada)',
    },
  },
  
  kn: {
    // Common
    common: {
      loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
      error: 'ದೋಷ',
      success: 'ಯಶಸ್ವಿ',
      save: 'ಉಳಿಸಿ',
      cancel: 'ರದ್ದುಮಾಡಿ',
      confirm: 'ದೃಢೀಕರಿಸಿ',
      reset: 'ಮರುಹೊಂದಿಸಿ',
      download: 'ಡೌನ್‌ಲೋಡ್',
      upload: 'ಅಪ್‌ಲೋಡ್',
      close: 'ಮುಚ್ಚಿ',
      retry: 'ಮರುಪ್ರಯತ್ನಿಸಿ',
      all: 'ಎಲ್ಲಾ',
      search: 'ಹುಡುಕಿ',
      filter: 'ಫಿಲ್ಟರ್',
    },
    
    // System & Support Dashboard
    support: {
      title: 'ವ್ಯವಸ್ಥೆ ಮತ್ತು ಬೆಂಬಲ',
      subtitle: 'ವ್ಯವಸ್ಥೆಯ ಆರೋಗ್ಯವನ್ನು ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ, ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಕಾನ್ಫಿಗರ್ ಮಾಡಿ',
    },
    
    // Health Checker
    health: {
      title: 'ವ್ಯವಸ್ಥೆಯ ಆರೋಗ್ಯ',
      subtitle: 'ಎಲ್ಲಾ ಸೇವೆಗಳ ನೈಜ-ಸಮಯ ಸ್ಥಿತಿ',
      vision: 'ವಿಷನ್ ಸೇವೆ',
      analytics: 'ಅನಾಲಿಟಿಕ್ಸ್ ಎಂಜಿನ್',
      backend: 'ಬ್ಯಾಕೆಂಡ್ API',
      status: {
        ok: 'ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿದೆ',
        down: 'ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿಲ್ಲ',
        unknown: 'ಅಜ್ಞಾತ',
      },
      lastChecked: 'ಕೊನೆಯ ಪರಿಶೀಲನೆ',
      checkNow: 'ಈಗ ಪರಿಶೀಲಿಸಿ',
      allSystemsOperational: 'ಎಲ್ಲಾ ವ್ಯವಸ್ಥೆಗಳು ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿವೆ',
      systemsDown: 'ವ್ಯವಸ್ಥೆಗಳು ಸಮಸ್ಯೆಗಳನ್ನು ಎದುರಿಸುತ್ತಿವೆ',
      checkingHealth: 'ಆರೋಗ್ಯವನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    },
    
    // Logging Panel
    logs: {
      title: 'ವ್ಯವಸ್ಥೆಯ ದಾಖಲೆಗಳು',
      subtitle: 'ವ್ಯವಸ್ಥೆಯ ಚಟುವಟಿಕೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ ಮತ್ತು ಫಿಲ್ಟರ್ ಮಾಡಿ',
      level: 'ಮಟ್ಟ',
      timestamp: 'ಸಮಯ',
      message: 'ಸಂದೇಶ',
      levels: {
        all: 'ಎಲ್ಲಾ ಮಟ್ಟಗಳು',
        info: 'ಮಾಹಿತಿ',
        warn: 'ಎಚ್ಚರಿಕೆ',
        error: 'ದೋಷ',
      },
      autoRefresh: 'ಸ್ವಯಂ-ರಿಫ್ರೆಶ್',
      refreshOptions: {
        off: 'ಆಫ್',
        '5s': 'ಪ್ರತಿ 5 ಸೆಕೆಂಡ್',
        '30s': 'ಪ್ರತಿ 30 ಸೆಕೆಂಡ್',
        '1m': 'ಪ್ರತಿ 1 ನಿಮಿಷ',
      },
      downloadLogs: 'ಎಲ್ಲಾ ದಾಖಲೆಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
      exportVisible: 'ಗೋಚರ ದಾಖಲೆಗಳನ್ನು ರಫ್ತು ಮಾಡಿ',
      noLogs: 'ಯಾವುದೇ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ',
      searchPlaceholder: 'ದಾಖಲೆಗಳನ್ನು ಹುಡುಕಿ...',
      limit: 'ಕೊನೆಯ ತೋರಿಸಿ',
      limitOptions: {
        '50': '50 ದಾಖಲೆಗಳು',
        '100': '100 ದಾಖಲೆಗಳು',
        '200': '200 ದಾಖಲೆಗಳು',
        '500': '500 ದಾಖಲೆಗಳು',
      },
    },
    
    // Settings Panel
    settings: {
      title: 'ವ್ಯವಸ್ಥೆಯ ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
      subtitle: 'ದಾಸ್ತಾನು ಮತ್ತು ವ್ಯವಸ್ಥೆಯ ನಡವಳಿಕೆಯನ್ನು ಕಾನ್ಫಿಗರ್ ಮಾಡಿ',
      defaultThreshold: 'ಡೀಫಾಲ್ಟ್ ರೀಸ್ಟಾಕ್ ಥ್ರೆಶೋಲ್ಡ್',
      defaultThresholdDesc: 'ರೀಸ್ಟಾಕ್ ಎಚ್ಚರಿಕೆಗೆ ಮೊದಲು ಕನಿಷ್ಠ ಪ್ರಮಾಣ',
      autoCreatePO: 'ಸ್ವಯಂ-ರಚಿಸು ಖರೀದಿ ಆದೇಶಗಳು',
      autoCreatePODesc: 'ಸ್ಟಾಕ್ ಥ್ರೆಶೋಲ್ಡ್‌ಗಿಂತ ಕಡಿಮೆಯಾದಾಗ ಸ್ವಯಂಚಾಲಿತವಾಗಿ PO ರಚಿಸಿ',
      cameraRefresh: 'ಕ್ಯಾಮೆರಾ ರಿಫ್ರೆಶ್ ಮಧ್ಯಂತರ (ಸೆಕೆಂಡುಗಳು)',
      cameraRefreshDesc: 'ವಿಷನ್ ಡಿಟೆಕ್ಷನ್ ಫೀಡ್ ಅನ್ನು ಎಷ್ಟು ಬಾರಿ ರಿಫ್ರೆಶ್ ಮಾಡಬೇಕು',
      restockPolicy: 'ರೀಸ್ಟಾಕ್ ನೀತಿ',
      restockPolicyDesc: 'ರೀಸ್ಟಾಕ್ ಪ್ರಮಾಣಗಳನ್ನು ಲೆಕ್ಕಾಚಾರ ಮಾಡುವ ವಿಧಾನ',
      policies: {
        minmax: 'ಕನಿಷ್ಠ-ಗರಿಷ್ಠ (ಸ್ಥಿರ ಪ್ರಮಾಣಗಳು)',
        eoq: 'ಆರ್ಥಿಕ ಆರ್ಡರ್ ಪ್ರಮಾಣ',
        custom: 'ಕಸ್ಟಮ್ ಅಲ್ಗಾರಿದಮ್',
      },
      resetToDefaults: 'ಡೀಫಾಲ್ಟ್‌ಗಳಿಗೆ ಮರುಹೊಂದಿಸಿ',
      saveSettings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಉಳಿಸಿ',
      settingsSaved: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ',
      settingsSaveFailed: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಉಳಿಸಲು ವಿಫಲವಾಗಿದೆ',
      confirmReset: 'ನೀವು ಎಲ್ಲಾ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಡೀಫಾಲ್ಟ್‌ಗೆ ಮರುಹೊಂದಿಸಲು ಖಚಿತವಾಗಿದ್ದೀರಾ?',
      validationError: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಧನಾತ್ಮಕ ಸಂಖ್ಯೆಗಳನ್ನು ನಮೂದಿಸಿ',
    },
    
    // Backup & Restore
    backup: {
      title: 'ಡೇಟಾ ಬ್ಯಾಕಪ್ ಮತ್ತು ಮರುಸ್ಥಾಪನೆ',
      subtitle: 'ದಾಸ್ತಾನು ಡೇಟಾವನ್ನು ರಫ್ತು ಮತ್ತು ಆಮದು ಮಾಡಿ',
      export: {
        title: 'ಡೇಟಾ ರಫ್ತು',
        button: 'ಬ್ಯಾಕಪ್ ರಫ್ತು',
        description: 'ದಾಸ್ತಾನು, ಸೆಟ್ಟಿಂಗ್‌ಗಳು ಮತ್ತು ಖರೀದಿ ಆದೇಶಗಳ ಸಂಪೂರ್ಣ ಬ್ಯಾಕಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
        success: 'ಬ್ಯಾಕಪ್ ಅನ್ನು ಯಶಸ್ವಿಯಾಗಿ ರಫ್ತು ಮಾಡಲಾಗಿದೆ',
        failed: 'ಬ್ಯಾಕಪ್ ರಫ್ತು ವಿಫಲವಾಗಿದೆ',
      },
      import: {
        title: 'ಡೇಟಾ ಆಮದು',
        button: 'ಬ್ಯಾಕಪ್ ಆಮದು',
        selectFile: 'ಬ್ಯಾಕಪ್ ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ',
        description: 'ಡೇಟಾವನ್ನು ಮರುಸ್ಥಾಪಿಸಲು ಬ್ಯಾಕಪ್ ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
        preview: 'ಆಮದು ಪೂರ್ವವೀಕ್ಷಣೆ',
        confirmImport: 'ಆಮದು ದೃಢೀಕರಿಸಿ',
        dryRun: 'ಡ್ರೈ ರನ್ (ಮಾನ್ಯತೆ ಮಾತ್ರ)',
        success: '{count} ದಾಖಲೆಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಆಮದು ಮಾಡಲಾಗಿದೆ',
        failed: 'ಬ್ಯಾಕಪ್ ಆಮದು ವಿಫಲವಾಗಿದೆ',
        invalidFile: 'ಅಮಾನ್ಯ ಬ್ಯಾಕಪ್ ಫೈಲ್ ಸ್ವರೂಪ',
        previewTitle: 'ಆಮದು ಪೂರ್ವವೀಕ್ಷಣೆ',
        previewDesc: 'ಈ ಬ್ಯಾಕಪ್ ಒಳಗೊಂಡಿದೆ:',
        items: '{count} ದಾಸ್ತಾನು ವಸ್ತುಗಳು',
        settings: 'ವ್ಯವಸ್ಥೆಯ ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
        orders: '{count} ಖರೀದಿ ಆದೇಶಗಳು',
        warningOverwrite: '⚠️ ಇದು ಅಸ್ತಿತ್ವದಲ್ಲಿರುವ ಡೇಟಾವನ್ನು ತಿದ್ದಿ ಬರೆಯುತ್ತದೆ. ದಯವಿಟ್ಟು ದೃಢೀಕರಿಸಿ.',
      },
    },
    
    // Language
    language: {
      label: 'ಭಾಷೆ',
      english: 'English',
      kannada: 'ಕನ್ನಡ (Kannada)',
    },
  },
};

// Language context
const LanguageContext = createContext();

// Language provider component
export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    // Load from localStorage or default to English
    return localStorage.getItem('aims_language') || 'en';
  });

  const setLanguage = (lang) => {
    setLanguageState(lang);
    localStorage.setItem('aims_language', lang);
  };

  const t = (key, replacements = {}) => {
    const keys = key.split('.');
    let value = translations[language];
    
    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k];
      } else {
        // Fallback to English if translation not found
        value = translations['en'];
        for (const k2 of keys) {
          if (value && typeof value === 'object') {
            value = value[k2];
          } else {
            return key; // Return key if not found
          }
        }
        break;
      }
    }
    
    // Replace placeholders like {count}
    if (typeof value === 'string' && Object.keys(replacements).length > 0) {
      Object.keys(replacements).forEach((placeholder) => {
        value = value.replace(`{${placeholder}}`, replacements[placeholder]);
      });
    }
    
    return value || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

// Hook to use translations
export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};

// Export translations for direct access if needed
export { translations };
