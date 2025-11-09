/**
 * Support Dashboard Test Page
 * 
 * Use this page to verify the Support Dashboard installation and features.
 * 
 * To test:
 * 1. Update your App.tsx or create a new route pointing to this component
 * 2. Set VITE_USE_MOCK_SUPPORT=true in .env
 * 3. Navigate to this page
 * 4. Go through the test checklist below
 */

import React, { useState } from 'react';
import { LanguageProvider } from '@/i18n/config';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import SupportDashboard from '@/components/SupportDashboard';
import HealthChecker from '@/components/HealthChecker';
import LoggingPanel from '@/components/LoggingPanel';
import SettingsPanel from '@/components/SettingsPanel';
import BackupRestore from '@/components/BackupRestore';

const TestPage = () => {
  const [testMode, setTestMode] = useState('full'); // 'full' | 'individual'
  const [checklist, setChecklist] = useState({
    toastWorks: false,
    languageWorks: false,
    healthWorks: false,
    logsWork: false,
    settingsWork: false,
    backupWorks: false,
  });

  const testToast = () => {
    toast.success('✓ Toast notifications are working!');
    setChecklist(prev => ({ ...prev, toastWorks: true }));
  };

  const TestChecklist = () => (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-gray-700 mb-6">
      <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
        Installation Test Checklist
      </h2>
      
      <div className="space-y-3">
        <ChecklistItem
          checked={checklist.toastWorks}
          label="Toast Notifications"
          action={
            <button
              onClick={testToast}
              className="ml-auto px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Test Toast
            </button>
          }
        />
        
        <ChecklistItem
          checked={checklist.languageWorks}
          label="Language Switching (Try switching language in header)"
          action={
            <button
              onClick={() => setChecklist(prev => ({ ...prev, languageWorks: true }))}
              className="ml-auto px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
            >
              Mark as Tested
            </button>
          }
        />
        
        <ChecklistItem
          checked={checklist.healthWorks}
          label="Health Checker (Check if status dots appear)"
          action={
            <button
              onClick={() => setChecklist(prev => ({ ...prev, healthWorks: true }))}
              className="ml-auto px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
            >
              Mark as Tested
            </button>
          }
        />
        
        <ChecklistItem
          checked={checklist.logsWork}
          label="Logging Panel (Try filtering and searching logs)"
          action={
            <button
              onClick={() => setChecklist(prev => ({ ...prev, logsWork: true }))}
              className="ml-auto px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
            >
              Mark as Tested
            </button>
          }
        />
        
        <ChecklistItem
          checked={checklist.settingsWork}
          label="Settings Panel (Try changing and saving settings)"
          action={
            <button
              onClick={() => setChecklist(prev => ({ ...prev, settingsWork: true }))}
              className="ml-auto px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
            >
              Mark as Tested
            </button>
          }
        />
        
        <ChecklistItem
          checked={checklist.backupWorks}
          label="Backup & Restore (Try exporting backup)"
          action={
            <button
              onClick={() => setChecklist(prev => ({ ...prev, backupWorks: true }))}
              className="ml-auto px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
            >
              Mark as Tested
            </button>
          }
        />
      </div>

      {Object.values(checklist).every(Boolean) && (
        <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border-2 border-green-500 rounded-lg">
          <p className="text-green-800 dark:text-green-200 font-semibold text-center">
            🎉 All tests passed! Your Support Dashboard is ready to use!
          </p>
        </div>
      )}
    </div>
  );

  return (
    <LanguageProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        {/* Test Header */}
        <div className="max-w-7xl mx-auto mb-6">
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-400 dark:border-yellow-600 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <svg className="w-6 h-6 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-yellow-900 dark:text-yellow-100 mb-1">
                  Test Mode Active
                </h3>
                <p className="text-sm text-yellow-800 dark:text-yellow-200 mb-3">
                  This page helps you verify the Support Dashboard installation. 
                  Make sure <code className="bg-yellow-100 dark:bg-yellow-900 px-1 rounded">VITE_USE_MOCK_SUPPORT=true</code> is set in your .env file.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTestMode('full')}
                    className={`px-3 py-1 text-sm rounded ${
                      testMode === 'full'
                        ? 'bg-yellow-600 text-white'
                        : 'bg-yellow-200 dark:bg-yellow-800 text-yellow-900 dark:text-yellow-100'
                    }`}
                  >
                    Full Dashboard
                  </button>
                  <button
                    onClick={() => setTestMode('individual')}
                    className={`px-3 py-1 text-sm rounded ${
                      testMode === 'individual'
                        ? 'bg-yellow-600 text-white'
                        : 'bg-yellow-200 dark:bg-yellow-800 text-yellow-900 dark:text-yellow-100'
                    }`}
                  >
                    Individual Components
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Test Checklist */}
        <div className="max-w-7xl mx-auto">
          <TestChecklist />
        </div>

        {/* Component Display */}
        <div className="max-w-7xl mx-auto">
          {testMode === 'full' ? (
            <SupportDashboard />
          ) : (
            <div className="space-y-6">
              <HealthChecker />
              <LoggingPanel />
              <SettingsPanel />
              <BackupRestore />
            </div>
          )}
        </div>

        {/* Test Info Footer */}
        <div className="max-w-7xl mx-auto mt-8 mb-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
              Quick Test Guide:
            </h4>
            <ol className="list-decimal list-inside space-y-1 text-sm text-blue-800 dark:text-blue-200">
              <li>Click "Test Toast" to verify notifications work</li>
              <li>Switch between English and Kannada in the language selector</li>
              <li>Go to Health tab - Click "Check Now" to refresh health status</li>
              <li>Go to Logs tab - Try filtering by level and searching logs</li>
              <li>Go to Settings tab - Change a setting and click Save</li>
              <li>Go to Backup tab - Click "Export Backup" to download JSON</li>
              <li>Import the backup file to test import functionality</li>
            </ol>
          </div>
        </div>
      </div>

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
};

const ChecklistItem = ({ checked, label, action }) => (
  <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
    <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${
      checked
        ? 'bg-green-500 text-white'
        : 'bg-gray-300 dark:bg-gray-700'
    }`}>
      {checked && (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      )}
    </div>
    <span className="flex-1 text-sm text-gray-700 dark:text-gray-300">{label}</span>
    {action}
  </div>
);

export default TestPage;
