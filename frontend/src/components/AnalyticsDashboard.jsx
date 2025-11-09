/**
 * AnalyticsDashboard Component
 * 
 * Parent component that composes all analytics subcomponents into a cohesive dashboard.
 * 
 * USAGE INSTRUCTIONS:
 * ====================
 * 
 * 1. Backend API Endpoints Required:
 *    - GET /api/analytics/forecast?sku=SKU&range=30
 *    - GET /api/analytics/thresholds
 *    - POST /api/thresholds/update (body: { sku, newThreshold })
 *    - GET /api/analytics/restock
 *    - POST /api/po/create (body: { sku, qty })
 *    - GET /api/analytics/sales_trends?range=30
 *    - GET /api/analytics/insights
 *    - GET /api/analytics/category_forecast
 * 
 * 2. If backend endpoints are not available:
 *    - All components use mock data from lib/apiAnalytics.js
 *    - Dashboard works out-of-the-box for demo/review purposes
 * 
 * 3. Integration with existing AIMS dashboard:
 *    - Import and render <AnalyticsDashboard /> in your main dashboard page
 *    - Pass availableSkus prop with array of SKU identifiers from your inventory
 *    - Use onPOCreated callback to refresh purchase orders panel when PO is created
 *    - Use onThresholdUpdate callback to refresh inventory when threshold changes
 * 
 * 4. Customization:
 *    - Edit API_BASE_URL in lib/apiAnalytics.js to point to your backend
 *    - Adjust grid layout in this file for different component arrangements
 *    - Modify Tailwind classes for custom styling
 * 
 * 5. Dependencies:
 *    - React: ^18.0.0
 *    - Chart.js: ^4.0.0
 *    - react-chartjs-2: ^5.0.0
 *    - Tailwind CSS: ^3.0.0
 * 
 * 6. Install Chart.js if not already installed:
 *    npm install chart.js react-chartjs-2
 * 
 * COMPONENTS INCLUDED:
 * ===================
 * - DemandForecastChart: Shows predicted vs actual demand with RMSE metric
 * - ThresholdAdjustmentTable: Recommends and applies threshold changes
 * - RestockRecommendationCard: Lists items to reorder with Create PO button
 * - SalesTrendsChart: Weekly/monthly sales visualization (nice-to-have)
 * - AIInsightsBox: AI-generated textual insights (nice-to-have)
 * - CategoryForecastChart: Category-level forecast comparison (nice-to-have)
 * 
 * FEATURES:
 * =========
 * - Responsive grid layout (2 columns on desktop, 1 on mobile)
 * - Loading skeletons for all components
 * - Error states with retry buttons
 * - Export to CSV functionality
 * - Toast notifications for user feedback
 * - Optimistic UI updates
 * - Mock data fallback for offline/demo mode
 */

import React, { useState } from 'react';
import DemandForecastChart from './DemandForecastChart';
import ThresholdAdjustmentTable from './ThresholdAdjustmentTable';
import RestockRecommendationCard from './RestockRecommendationCard';
import SalesTrendsChart from './SalesTrendsChart';
import AIInsightsBox from './AIInsightsBox';
import CategoryForecastChart from './CategoryForecastChart';

const AnalyticsDashboard = ({ 
  availableSkus = ['INT-001', 'INT-002', 'INT-003', 'INT-004', 'INT-005'],
  onPOCreated,
  onThresholdUpdate,
}) => {
  const [showAllComponents, setShowAllComponents] = useState(true);

  // Handler for when a PO is created from restock recommendations
  const handlePOCreated = (poData) => {
    console.log('Purchase Order Created:', poData);
    
    // Call parent callback if provided
    if (onPOCreated) {
      onPOCreated(poData);
    }
  };

  // Handler for when a threshold is updated
  const handleThresholdUpdate = (updateData) => {
    console.log('Threshold Updated:', updateData);
    
    // Call parent callback if provided
    if (onThresholdUpdate) {
      onThresholdUpdate(updateData);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      {/* Dashboard Header */}
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Analytics Engine
            </h1>
            <p className="text-gray-600">
              AI-powered demand forecasting, threshold optimization, and restock recommendations
            </p>
          </div>
          
          {/* Toggle for nice-to-have components */}
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showAllComponents}
                onChange={(e) => setShowAllComponents(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Show all components</span>
            </label>
          </div>
        </div>
      </div>

      {/* Main Analytics Grid */}
      <div className="space-y-6">
        {/* Row 1: Core Components */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Demand Forecast Chart */}
          <div className="lg:col-span-2">
            <DemandForecastChart availableSkus={availableSkus} />
          </div>
        </div>

        {/* Row 2: Threshold & Restock */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Threshold Adjustment Table */}
          <div>
            <ThresholdAdjustmentTable onUpdate={handleThresholdUpdate} />
          </div>
          
          {/* Restock Recommendation Card */}
          <div>
            <RestockRecommendationCard onPOCreated={handlePOCreated} />
          </div>
        </div>

        {/* Row 3: Nice-to-have Components (conditionally rendered) */}
        {showAllComponents && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Sales Trends Chart */}
              <div>
                <SalesTrendsChart />
              </div>
              
              {/* AI Insights Box */}
              <div>
                <AIInsightsBox />
              </div>
            </div>

            {/* Row 4: Category Forecast */}
            <div className="grid grid-cols-1 gap-6">
              <div>
                <CategoryForecastChart />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-8 p-4 bg-white rounded-lg shadow-md border border-gray-200">
        <div className="flex items-start gap-3">
          <svg 
            className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" 
            fill="currentColor" 
            viewBox="0 0 20 20"
          >
            <path 
              fillRule="evenodd" 
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" 
              clipRule="evenodd" 
            />
          </svg>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-gray-900 mb-1">About This Dashboard</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              This analytics engine uses AI/ML models to predict demand, optimize reorder thresholds, 
              and recommend restocks. All components work with mock data if backend APIs are unavailable. 
              Adjust the API_BASE_URL in <code className="px-1 py-0.5 bg-gray-100 rounded text-xs">
              src/lib/apiAnalytics.js</code> to connect to your backend server.
            </p>
          </div>
        </div>
      </div>

      {/* Export All Data Button */}
      <div className="mt-6 flex justify-center">
        <button
          onClick={() => {
            // Could trigger export of all visible data
            console.log('Export all analytics data');
          }}
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl"
        >
          Export All Analytics Data
        </button>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
