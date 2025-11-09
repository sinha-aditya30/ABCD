/**
 * SupportDashboard Component
 * 
 * Main parent component that composes all System & Support features:
 *  - HealthChecker: Real-time system health monitoring
 *  - LoggingPanel: System logs with filtering and export
 *  - SettingsPanel: Configure system settings
 *  - BackupRestore: Data backup and restore functionality
 *  - Language Switcher: Toggle between English and Kannada
 * 
 * CONFIGURATION:
 * 
 * 1. Backend URL:
 *    Set VITE_BACKEND_URL in your .env file:
 *      VITE_BACKEND_URL=http://localhost:5000
 * 
 * 2. Mock Mode:
 *    Force mock data by setting in .env:
 *      VITE_USE_MOCK_SUPPORT=true
 *    
 *    Mock mode automatically activates if backend is unreachable.
 *    All mock data persists in session storage during runtime.
 * 
 * 3. Integration:
 *    Wrap your app with LanguageProvider in main.tsx:
 *      import { LanguageProvider } from '@/i18n/config';
 *      <LanguageProvider>
 *        <App />
 *      </LanguageProvider>
 * 
 * 4. Toast Notifications:
 *    Ensure react-toastify is set up in your app:
 *      import { ToastContainer } from 'react-toastify';
 *      import 'react-toastify/dist/ReactToastify.css';
 *      <ToastContainer />
 * 
 * USAGE:
 *    import SupportDashboard from '@/components/SupportDashboard';
 *    <SupportDashboard />
 */

import React, { useState } from 'react';
import { useTranslation } from '@/i18n/config';
import HealthChecker from '@/components/HealthChecker';
import LoggingPanel from '@/components/LoggingPanel';
import SettingsPanel from '@/components/SettingsPanel';
import BackupRestore from '@/components/BackupRestore';

const SupportDashboard = () => {
  const { t, language, setLanguage } = useTranslation();
  const [activeTab, setActiveTab] = useState('health');

  const tabs = [
    { id: 'health', label: t('health.title'), icon: 'pulse' },
    { id: 'logs', label: t('logs.title'), icon: 'document' },
    { id: 'settings', label: t('settings.title'), icon: 'cog' },
    { id: 'backup', label: t('backup.title'), icon: 'database' },
  ];

  const renderIcon = (iconName) => {
    const icons = {
      pulse: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
      document: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      cog: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      database: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
        </svg>
      ),
    };
    
    return icons[iconName] || icons.cog;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            {/* Title */}
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {t('support.title')}
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {t('support.subtitle')}
              </p>
            </div>

            {/* Language Switcher */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('language.label')}:
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              >
                <option value="en">{t('language.english')}</option>
                <option value="kn">{t('language.kannada')}</option>
              </select>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-lg transition-colors whitespace-nowrap
                  ${activeTab === tab.id
                    ? 'bg-gray-50 dark:bg-gray-900 text-blue-600 dark:text-blue-400 border-t-2 border-blue-600 dark:border-blue-400'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }
                `}
              >
                {renderIcon(tab.icon)}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Health Tab */}
        {activeTab === 'health' && (
          <div className="space-y-6">
            <HealthChecker />
          </div>
        )}

        {/* Logs Tab */}
        {activeTab === 'logs' && (
          <div className="space-y-6">
            <LoggingPanel />
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <SettingsPanel />
          </div>
        )}

        {/* Backup Tab */}
        {activeTab === 'backup' && (
          <div className="space-y-6">
            <BackupRestore />
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div className="text-sm text-blue-800 dark:text-blue-200">
              <p className="font-semibold mb-1">Configuration Notes:</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Backend URL: Set <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">VITE_BACKEND_URL</code> in .env</li>
                <li>Mock Mode: Set <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">VITE_USE_MOCK_SUPPORT=true</code> to force mock data</li>
                <li>Auto-fallback: System automatically uses mock data if backend is unavailable</li>
                <li>Data Persistence: Mock data persists in session storage during runtime</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportDashboard;
