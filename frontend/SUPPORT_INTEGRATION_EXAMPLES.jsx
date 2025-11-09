/**
 * Example Integration of Support Dashboard
 * 
 * This file shows how to integrate the SupportDashboard into your existing AIMS app.
 * Choose one of the integration methods below based on your routing setup.
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { LanguageProvider } from '@/i18n/config';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Import your existing pages
import DashboardPage from '@/pages/DashboardPage';
import LandingPage from '@/pages/LandingPage';

// Import the new Support Dashboard
import SupportDashboard from '@/components/SupportDashboard';

/**
 * METHOD 1: Add as a separate route/page
 * Best for: Adding Support as a new top-level section
 */
function AppWithRouting() {
  return (
    <LanguageProvider>
      <Router>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
          {/* Navigation */}
          <nav className="bg-white dark:bg-gray-800 shadow">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16">
                <div className="flex space-x-8">
                  <Link
                    to="/"
                    className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 dark:text-gray-100"
                  >
                    Home
                  </Link>
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 dark:text-gray-100"
                  >
                    Inventory Dashboard
                  </Link>
                  <Link
                    to="/support"
                    className="inline-flex items-center px-1 pt-1 text-sm font-medium text-gray-900 dark:text-gray-100"
                  >
                    System & Support
                  </Link>
                </div>
              </div>
            </div>
          </nav>

          {/* Routes */}
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/support" element={<SupportDashboard />} />
          </Routes>
        </div>
      </Router>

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

/**
 * METHOD 2: Embed within existing dashboard
 * Best for: Adding Support as a tab in existing dashboard
 */
function AppWithTabs() {
  const [activeTab, setActiveTab] = React.useState('inventory');

  return (
    <LanguageProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Tab Navigation */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-8">
              <button
                onClick={() => setActiveTab('inventory')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'inventory'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Inventory Management
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'analytics'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Analytics
              </button>
              <button
                onClick={() => setActiveTab('support')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'support'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                System & Support
              </button>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'inventory' && <DashboardPage />}
          {activeTab === 'analytics' && <div>Analytics Content</div>}
          {activeTab === 'support' && <SupportDashboard />}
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
}

/**
 * METHOD 3: Standalone usage (for testing or demos)
 * Best for: Quick testing, demos, or isolated usage
 */
function AppStandalone() {
  return (
    <LanguageProvider>
      <SupportDashboard />
      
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

/**
 * METHOD 4: Use individual components separately
 * Best for: Custom layouts or mixing with existing UI
 */
import HealthChecker from '@/components/HealthChecker';
import LoggingPanel from '@/components/LoggingPanel';
import SettingsPanel from '@/components/SettingsPanel';
import BackupRestore from '@/components/BackupRestore';

function AppCustomLayout() {
  return (
    <LanguageProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
        <h1 className="text-3xl font-bold mb-8">Custom Layout</h1>
        
        {/* Two column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Left column */}
          <div className="space-y-6">
            <HealthChecker />
            <BackupRestore />
          </div>
          
          {/* Right column */}
          <div className="space-y-6">
            <SettingsPanel />
          </div>
        </div>
        
        {/* Full width */}
        <div>
          <LoggingPanel />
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
}

// Export the method you want to use
export default AppWithRouting; // Or AppWithTabs, AppStandalone, AppCustomLayout
