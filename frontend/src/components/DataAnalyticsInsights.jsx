import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, TrendingDown, PieChart, LineChart, Package, DollarSign, Activity, Download } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

/**
 * Data Analytics & Insights Component
 * 
 * Feature 8: Data Analytics & Insights
 * - Visual insights: product demand trends, stock movement, loss prevention
 * - Helps optimize shelf space and improve operational efficiency
 * - Charts, graphs, and performance insights
 * - Export capabilities
 */

const DataAnalyticsInsights = () => {
  const [analytics, setAnalytics] = useState({
    demandTrends: [],
    stockMovement: [],
    topProducts: [],
    lowPerformers: [],
    categoryBreakdown: [],
    insights: []
  });
  const [timeRange, setTimeRange] = useState('7days');
  const [loading, setLoading] = useState(false);

  // Fetch and calculate analytics
  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/inventory');
      if (response.ok) {
        const data = await response.json();
        const items = data.items || [];
        
        // Calculate analytics
        const calculated = calculateAnalytics(items);
        setAnalytics(calculated);
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate comprehensive analytics
  const calculateAnalytics = (items) => {
    // Simulate demand trends
    const demandTrends = items.slice(0, 5).map(item => ({
      sku: item.sku,
      name: item.name,
      currentDemand: Math.floor(Math.random() * 100) + 50,
      previousDemand: Math.floor(Math.random() * 100) + 30,
      trend: Math.random() > 0.5 ? 'up' : 'down',
      changePercent: Math.floor(Math.random() * 40) - 10
    }));

    // Stock movement analysis
    const stockMovement = items.slice(0, 8).map(item => ({
      sku: item.sku,
      name: item.name,
      inbound: Math.floor(Math.random() * 50),
      outbound: Math.floor(Math.random() * 80),
      current: item.quantity,
      velocity: Math.random() * 5 + 1 // units/day
    }));

    // Top performing products
    const topProducts = items
      .map(item => ({
        ...item,
        score: item.quantity * (Math.random() * 2 + 1)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    // Low performers
    const lowPerformers = items
      .map(item => ({
        ...item,
        score: item.quantity * Math.random()
      }))
      .sort((a, b) => a.score - b.score)
      .slice(0, 5);

    // Category breakdown (simulated)
    const categories = ['Beverages', 'Snacks', 'Candy', 'Dairy', 'Bakery'];
    const categoryBreakdown = categories.map(cat => ({
      category: cat,
      count: Math.floor(Math.random() * 50) + 10,
      value: Math.floor(Math.random() * 5000) + 1000,
      percentage: Math.floor(Math.random() * 30) + 10
    }));

    // Generate insights
    const insights = generateInsights(items, demandTrends, stockMovement);

    return {
      demandTrends,
      stockMovement,
      topProducts,
      lowPerformers,
      categoryBreakdown,
      insights
    };
  };

  // Generate actionable insights
  const generateInsights = (items, trends, movement) => {
    const insights = [];

    // Low stock insights
    const lowStock = items.filter(i => i.quantity <= i.reorderThreshold);
    if (lowStock.length > 0) {
      insights.push({
        type: 'warning',
        icon: 'alert',
        title: 'Low Stock Alert',
        message: `${lowStock.length} items are below reorder threshold`,
        action: 'Review restock schedule'
      });
    }

    // High demand insights
    const highDemand = trends.filter(t => t.changePercent > 20);
    if (highDemand.length > 0) {
      insights.push({
        type: 'success',
        icon: 'trending',
        title: 'High Demand Products',
        message: `${highDemand.length} products showing increased demand`,
        action: 'Consider increasing stock levels'
      });
    }

    // Slow movers
    const slowMovers = movement.filter(m => m.velocity < 2);
    if (slowMovers.length > 0) {
      insights.push({
        type: 'info',
        icon: 'info',
        title: 'Slow Moving Items',
        message: `${slowMovers.length} items with low turnover rate`,
        action: 'Optimize shelf space allocation'
      });
    }

    // Overstocked items
    const overStocked = items.filter(i => i.quantity > i.reorderThreshold * 3);
    if (overStocked.length > 0) {
      insights.push({
        type: 'warning',
        icon: 'package',
        title: 'Overstocked Items',
        message: `${overStocked.length} items with excess inventory`,
        action: 'Consider promotional activities'
      });
    }

    return insights;
  };

  // Export analytics data
  const handleExport = () => {
    const exportData = {
      generatedAt: new Date().toISOString(),
      timeRange,
      analytics
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${Date.now()}.json`;
    a.click();
  };

  useEffect(() => {
    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, [timeRange]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Data Analytics & Insights
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Performance metrics • Trends • Optimization insights
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-sm"
            >
              <option value="24hours">Last 24 Hours</option>
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
              <option value="90days">Last 90 Days</option>
            </select>
            
            <Button onClick={handleExport} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Quick Insights */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-blue-700 dark:text-blue-400">Total Movement</span>
            </div>
            <p className="text-2xl font-bold text-blue-900 dark:text-blue-300">
              {analytics.stockMovement.reduce((sum, m) => sum + m.outbound, 0)}
            </p>
            <p className="text-xs text-blue-600 mt-1">Units moved</p>
          </div>
          
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-5 h-5 text-green-600" />
              <span className="text-sm text-green-700 dark:text-green-400">Total Value</span>
            </div>
            <p className="text-2xl font-bold text-green-900 dark:text-green-300">
              ${analytics.categoryBreakdown.reduce((sum, c) => sum + c.value, 0).toLocaleString()}
            </p>
            <p className="text-xs text-green-600 mt-1">Inventory value</p>
          </div>
          
          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-purple-700 dark:text-purple-400">Avg Velocity</span>
            </div>
            <p className="text-2xl font-bold text-purple-900 dark:text-purple-300">
              {(analytics.stockMovement.reduce((sum, m) => sum + m.velocity, 0) / 
                Math.max(analytics.stockMovement.length, 1)).toFixed(1)}
            </p>
            <p className="text-xs text-purple-600 mt-1">Units/day</p>
          </div>
          
          <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-5 h-5 text-orange-600" />
              <span className="text-sm text-orange-700 dark:text-orange-400">Categories</span>
            </div>
            <p className="text-2xl font-bold text-orange-900 dark:text-orange-300">
              {analytics.categoryBreakdown.length}
            </p>
            <p className="text-xs text-orange-600 mt-1">Product categories</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Demand Trends */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
              Demand Trends
            </h3>
            
            <div className="space-y-3">
              {analytics.demandTrends.map((item) => (
                <div key={item.sku} className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {item.name}
                    </span>
                    <Badge variant={item.trend === 'up' ? 'success' : 'destructive'}>
                      {item.trend === 'up' ? '↑' : '↓'} {Math.abs(item.changePercent)}%
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-500 dark:text-gray-400">Previous</span>
                        <span className="font-semibold">{item.previousDemand}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 dark:text-gray-400">Current</span>
                        <span className="font-bold text-blue-600">{item.currentDemand}</span>
                      </div>
                    </div>
                    
                    {/* Visual bar */}
                    <div className="w-24 h-16 bg-gray-200 dark:bg-gray-700 rounded relative overflow-hidden">
                      <div 
                        className={`absolute bottom-0 w-full ${
                          item.trend === 'up' ? 'bg-green-500' : 'bg-red-500'
                        }`}
                        style={{ height: `${(item.currentDemand / 150) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stock Movement */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-purple-600" />
              Stock Movement
            </h3>
            
            <div className="space-y-3">
              {analytics.stockMovement.map((item) => (
                <div key={item.sku} className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-semibold text-gray-900 dark:text-white text-sm">
                      {item.name}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {item.velocity.toFixed(1)} units/day
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="bg-green-100 dark:bg-green-900/30 rounded p-2">
                      <p className="text-green-700 dark:text-green-400 mb-1">In</p>
                      <p className="font-bold text-green-900 dark:text-green-300">
                        +{item.inbound}
                      </p>
                    </div>
                    <div className="bg-red-100 dark:bg-red-900/30 rounded p-2">
                      <p className="text-red-700 dark:text-red-400 mb-1">Out</p>
                      <p className="font-bold text-red-900 dark:text-red-300">
                        -{item.outbound}
                      </p>
                    </div>
                    <div className="bg-blue-100 dark:bg-blue-900/30 rounded p-2">
                      <p className="text-blue-700 dark:text-blue-400 mb-1">Stock</p>
                      <p className="font-bold text-blue-900 dark:text-blue-300">
                        {item.current}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Products */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Package className="w-5 h-5 mr-2 text-green-600" />
              Top Performers
            </h3>
            
            <div className="space-y-2">
              {analytics.topProducts.map((item, index) => (
                <div key={item.sku} className="flex items-center gap-3 bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                  <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {item.sku} • Score: {item.score.toFixed(0)}
                    </p>
                  </div>
                  <Badge variant="success">Top {index + 1}</Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Category Breakdown */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <PieChart className="w-5 h-5 mr-2 text-orange-600" />
              Category Breakdown
            </h3>
            
            <div className="space-y-3">
              {analytics.categoryBreakdown.map((cat) => (
                <div key={cat.category} className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {cat.category}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {cat.percentage}%
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-4 mb-2">
                    <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                        style={{ width: `${cat.percentage}%` }}
                      />
                    </div>
                  </div>
                  
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>{cat.count} items</span>
                    <span>${cat.value.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Actionable Insights */}
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <LineChart className="w-5 h-5 mr-2 text-cyan-600" />
            Actionable Insights
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analytics.insights.map((insight, index) => (
              <div 
                key={index}
                className={`rounded-lg p-4 border-l-4 ${
                  insight.type === 'warning' ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-600' :
                  insight.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 border-green-600' :
                  'bg-blue-50 dark:bg-blue-900/20 border-blue-600'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    insight.type === 'warning' ? 'bg-yellow-200 dark:bg-yellow-800' :
                    insight.type === 'success' ? 'bg-green-200 dark:bg-green-800' :
                    'bg-blue-200 dark:bg-blue-800'
                  }`}>
                    {insight.type === 'warning' && <TrendingDown className="w-5 h-5 text-yellow-700" />}
                    {insight.type === 'success' && <TrendingUp className="w-5 h-5 text-green-700" />}
                    {insight.type === 'info' && <Activity className="w-5 h-5 text-blue-700" />}
                  </div>
                  
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-1">
                      {insight.title}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {insight.message}
                    </p>
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      💡 {insight.action}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataAnalyticsInsights;
