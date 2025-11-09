/**
 * Analytics Engine Setup & Integration Example
 * 
 * This file demonstrates how to integrate the Analytics Engine
 * into your existing AIMS dashboard.
 */

import React, { useState, useEffect } from 'react';
import AnalyticsDashboard from './components/AnalyticsDashboard';

/**
 * Example 1: Standalone Analytics Page
 * Use this if you want analytics on a separate route/page
 */
export function AnalyticsPage() {
  const [inventory, setInventory] = useState([]);

  useEffect(() => {
    // Fetch your inventory data
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/inventory');
      const data = await response.json();
      setInventory(data);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    }
  };

  // Extract SKUs from inventory
  const availableSkus = inventory.map(item => item.sku);

  return (
    <div>
      <AnalyticsDashboard 
        availableSkus={availableSkus}
        onPOCreated={handlePOCreated}
        onThresholdUpdate={handleThresholdUpdate}
      />
    </div>
  );

  function handlePOCreated(poData) {
    console.log('Purchase Order Created:', poData);
    // Optionally refresh your PO panel or show notification
    alert(`PO ${poData.po_id} created for ${poData.sku}: ${poData.qty} units`);
  }

  function handleThresholdUpdate(data) {
    console.log('Threshold Updated:', data);
    // Optionally refresh your inventory table
    fetchInventory();
  }
}

/**
 * Example 2: Integrated into Main Dashboard
 * Use this if you want analytics as part of your main dashboard view
 */
export function IntegratedDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [inventory, setInventory] = useState([]);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'inventory', label: 'Inventory' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'orders', label: 'Orders' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="flex gap-4">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="container mx-auto px-4 py-6">
        {activeTab === 'overview' && <OverviewTab />}
        {activeTab === 'inventory' && <InventoryTab />}
        {activeTab === 'analytics' && (
          <AnalyticsDashboard 
            availableSkus={inventory.map(item => item.sku)}
            onPOCreated={(poData) => {
              console.log('PO Created:', poData);
              setActiveTab('orders'); // Switch to orders tab
            }}
            onThresholdUpdate={(data) => {
              console.log('Threshold Updated:', data);
              // Refresh inventory data
            }}
          />
        )}
        {activeTab === 'orders' && <OrdersTab />}
      </div>
    </div>
  );
}

/**
 * Example 3: Analytics Widget in Dashboard
 * Use this to show a compact analytics summary in your main dashboard
 */
export function DashboardWithAnalyticsWidget() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
      {/* Main Dashboard Content */}
      <div className="lg:col-span-2 space-y-6">
        <KPICards />
        <InventoryTable />
        <PurchaseOrdersPanel />
      </div>

      {/* Analytics Sidebar */}
      <div className="space-y-6">
        <QuickAnalyticsWidget />
        <AlertsPanel />
      </div>
    </div>
  );
}

/**
 * Example 4: Using Individual Analytics Components
 * Use this if you want to place components in different locations
 */
export function CustomLayoutDashboard() {
  return (
    <div className="p-6 space-y-6">
      {/* Top Row: KPIs and Demand Forecast */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <KPICards />
        </div>
        <div>
          <DemandForecastChart availableSkus={['INT-001', 'INT-002']} />
        </div>
      </div>

      {/* Middle Row: Inventory and Thresholds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <InventoryTable />
        </div>
        <div>
          <ThresholdAdjustmentTable onUpdate={(data) => console.log(data)} />
        </div>
      </div>

      {/* Bottom Row: Restock and Sales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <RestockRecommendationCard onPOCreated={(data) => console.log(data)} />
        </div>
        <div>
          <SalesTrendsChart />
        </div>
      </div>
    </div>
  );
}

/**
 * Example 5: React Router Integration
 */
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

export function AppWithRouter() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        {/* Navigation */}
        <nav className="bg-white border-b border-gray-200">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-8">
                <h1 className="text-xl font-bold text-gray-900">AIMS Dashboard</h1>
                <div className="flex gap-4">
                  <Link to="/" className="text-gray-600 hover:text-gray-900">
                    Dashboard
                  </Link>
                  <Link to="/analytics" className="text-gray-600 hover:text-gray-900">
                    Analytics
                  </Link>
                  <Link to="/inventory" className="text-gray-600 hover:text-gray-900">
                    Inventory
                  </Link>
                  <Link to="/orders" className="text-gray-600 hover:text-gray-900">
                    Orders
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Routes */}
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/analytics" element={<AnalyticsDashboard />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/orders" element={<OrdersPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

// Placeholder components (replace with your actual components)
function OverviewTab() { return <div>Overview Content</div>; }
function InventoryTab() { return <div>Inventory Content</div>; }
function OrdersTab() { return <div>Orders Content</div>; }
function KPICards() { return <div>KPI Cards</div>; }
function InventoryTable() { return <div>Inventory Table</div>; }
function PurchaseOrdersPanel() { return <div>PO Panel</div>; }
function QuickAnalyticsWidget() { return <div>Quick Analytics</div>; }
function AlertsPanel() { return <div>Alerts</div>; }
function DashboardPage() { return <div>Dashboard</div>; }
function InventoryPage() { return <div>Inventory</div>; }
function OrdersPage() { return <div>Orders</div>; }

// Import individual components if needed
import DemandForecastChart from './components/DemandForecastChart';
import ThresholdAdjustmentTable from './components/ThresholdAdjustmentTable';
import RestockRecommendationCard from './components/RestockRecommendationCard';

/**
 * CONFIGURATION CHECKLIST
 * =======================
 * 
 * 1. [ ] Install dependencies:
 *        npm install chart.js react-chartjs-2
 * 
 * 2. [ ] Update API_BASE_URL in src/lib/apiAnalytics.js
 * 
 * 3. [ ] Import AnalyticsDashboard in your main app file
 * 
 * 4. [ ] Pass availableSkus prop with your inventory SKUs
 * 
 * 5. [ ] Implement onPOCreated callback to refresh PO panel
 * 
 * 6. [ ] Implement onThresholdUpdate callback to refresh inventory
 * 
 * 7. [ ] Test with mock data first (no backend needed)
 * 
 * 8. [ ] Connect to real backend endpoints
 * 
 * 9. [ ] Customize styling with Tailwind classes if needed
 * 
 * 10. [ ] Add error tracking (Sentry, LogRocket, etc.)
 */

/**
 * BACKEND ENDPOINTS CHECKLIST
 * ============================
 * 
 * Ensure these endpoints are implemented in your backend:
 * 
 * [ ] GET  /api/analytics/forecast?sku=SKU&range=30
 * [ ] GET  /api/analytics/thresholds
 * [ ] POST /api/thresholds/update
 * [ ] GET  /api/analytics/restock
 * [ ] POST /api/po/create
 * [ ] GET  /api/analytics/sales_trends?range=30
 * [ ] GET  /api/analytics/insights
 * [ ] GET  /api/analytics/category_forecast
 * 
 * Note: If endpoints are not ready, components will use mock data automatically.
 */
