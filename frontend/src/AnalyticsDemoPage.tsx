/**
 * Analytics Dashboard Demo Page
 * 
 * This is a simple demo page showing how to use the Analytics Dashboard.
 * You can copy this into your App.tsx or create a new route for it.
 */

import React from 'react';
import AnalyticsDashboard from './components/AnalyticsDashboard';

/**
 * Simple Demo: Just render the dashboard
 */
export function SimpleAnalyticsDemo() {
  return (
    <div className="min-h-screen bg-gray-50">
      <AnalyticsDashboard />
    </div>
  );
}

/**
 * Full Demo: With callbacks and custom SKUs
 */
export function FullAnalyticsDemo() {
  // Example: Your inventory SKUs
  const inventorySkus = [
    'INT-001',
    'INT-002', 
    'INT-003',
    'INT-004',
    'INT-005'
  ];

  // Handler for when a purchase order is created
  const handlePOCreated = (poData: any) => {
    console.log('✅ Purchase Order Created:', poData);
    // In a real app, you might:
    // - Show a success notification
    // - Refresh the purchase orders list
    // - Update inventory counts
    // - Send analytics event
    alert(`PO ${poData.po_id} created for ${poData.sku}: ${poData.qty} units`);
  };

  // Handler for when a threshold is updated
  const handleThresholdUpdate = (data: any) => {
    console.log('✅ Threshold Updated:', data);
    // In a real app, you might:
    // - Show a success notification
    // - Refresh inventory table
    // - Update dashboard KPIs
    // - Log audit event
    alert(`Threshold for ${data.sku} updated to ${data.threshold}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AnalyticsDashboard 
        availableSkus={inventorySkus}
        onPOCreated={handlePOCreated}
        onThresholdUpdate={handleThresholdUpdate}
      />
    </div>
  );
}

/**
 * Demo with Navigation
 */
export function AnalyticsWithNav() {
  const [activeView, setActiveView] = React.useState<'analytics' | 'inventory' | 'orders'>('analytics');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-2xl font-bold text-gray-900">AIMS Dashboard</h1>
            
            <div className="flex gap-4">
              <button
                onClick={() => setActiveView('analytics')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  activeView === 'analytics'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                Analytics
              </button>
              <button
                onClick={() => setActiveView('inventory')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  activeView === 'inventory'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                Inventory
              </button>
              <button
                onClick={() => setActiveView('orders')}
                className={`px-4 py-2 rounded-md font-medium transition-colors ${
                  activeView === 'orders'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                Orders
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="container mx-auto">
        {activeView === 'analytics' && <AnalyticsDashboard />}
        {activeView === 'inventory' && (
          <div className="p-8 text-center text-gray-500">
            Inventory view (your existing component)
          </div>
        )}
        {activeView === 'orders' && (
          <div className="p-8 text-center text-gray-500">
            Orders view (your existing component)
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Quick Test Function
 * Run this in your browser console to test API client
 */
export async function testAnalyticsAPI() {
  console.log('🧪 Testing Analytics API...\n');
  
  try {
    const { 
      getForecast, 
      getThresholdAdjustments, 
      getRestockRecommendations,
      getSalesTrends,
      getInsights,
      getCategoryForecast
    } = await import('./lib/apiAnalytics');

    console.log('1️⃣ Testing Forecast API...');
    const forecast = await getForecast('INT-001', 30);
    console.log('✅ Forecast:', forecast);

    console.log('\n2️⃣ Testing Thresholds API...');
    const thresholds = await getThresholdAdjustments();
    console.log('✅ Thresholds:', thresholds);

    console.log('\n3️⃣ Testing Restock API...');
    const restock = await getRestockRecommendations();
    console.log('✅ Restock:', restock);

    console.log('\n4️⃣ Testing Sales Trends API...');
    const sales = await getSalesTrends(30);
    console.log('✅ Sales:', sales);

    console.log('\n5️⃣ Testing AI Insights API...');
    const insights = await getInsights();
    console.log('✅ Insights:', insights);

    console.log('\n6️⃣ Testing Category Forecast API...');
    const category = await getCategoryForecast();
    console.log('✅ Category:', category);

    console.log('\n✅ All API tests passed!');
    return true;
  } catch (error) {
    console.error('❌ API test failed:', error);
    return false;
  }
}

// Export for use in other files
export default FullAnalyticsDemo;

/**
 * USAGE IN YOUR APP
 * =================
 * 
 * Option 1: Replace your App.tsx content
 * ```tsx
 * import { FullAnalyticsDemo } from './AnalyticsDemoPage';
 * 
 * function App() {
 *   return <FullAnalyticsDemo />;
 * }
 * ```
 * 
 * Option 2: Add as a route
 * ```tsx
 * import { FullAnalyticsDemo } from './AnalyticsDemoPage';
 * 
 * <Routes>
 *   <Route path="/analytics" element={<FullAnalyticsDemo />} />
 * </Routes>
 * ```
 * 
 * Option 3: Test API in console
 * ```javascript
 * import { testAnalyticsAPI } from './AnalyticsDemoPage';
 * testAnalyticsAPI();
 * ```
 */
