/**
 * SalesTrendsChart Component
 * 
 * Displays weekly/monthly sales trends in a bar or line chart.
 * 
 * API Endpoint: GET /api/analytics/sales_trends?range=30
 * Response: { labels: [...periods], sales: [...numbers] }
 * 
 * Features:
 * - Date range selection (7, 30, 90 days)
 * - Bar chart visualization
 * - Total sales metric
 * - Average sales per period
 * - Growth percentage indicator
 * - Export to CSV functionality
 */

import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getSalesTrends } from '../lib/apiAnalytics';
import { exportSalesTrendsToCSV } from '../utils/csvExport';

const SalesTrendsChart = () => {
  const [dateRange, setDateRange] = useState(30);
  const [trendsData, setTrendsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadTrends();
  }, [dateRange]);

  const loadTrends = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await getSalesTrends(dateRange);
      setTrendsData(data);
    } catch (err) {
      setError('Failed to load sales trends');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (trendsData) {
      exportSalesTrendsToCSV(trendsData);
    }
  };

  // Calculate metrics
  const totalSales = trendsData?.sales?.reduce((a, b) => a + b, 0) || 0;
  const averageSales = trendsData?.sales?.length > 0 
    ? (totalSales / trendsData.sales.length).toFixed(0) 
    : 0;
  
  // Calculate growth (compare last period to previous)
  const growth = trendsData?.sales?.length >= 2
    ? (((trendsData.sales[trendsData.sales.length - 1] - trendsData.sales[trendsData.sales.length - 2]) / 
       trendsData.sales[trendsData.sales.length - 2]) * 100).toFixed(1)
    : 0;

  // Transform data for Recharts
  const chartData = trendsData ? trendsData.labels.map((label, index) => ({
    period: label,
    sales: trendsData.sales[index],
  })) : [];

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header with controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <h2 className="text-xl font-semibold text-gray-800">Sales Trends</h2>
        
        <div className="flex flex-wrap gap-3">
          {/* Date Range Selection */}
          <select
            value={dateRange}
            onChange={(e) => setDateRange(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          >
            <option value={7}>7 Days</option>
            <option value={30}>30 Days</option>
            <option value={90}>90 Days</option>
          </select>

          {/* Export Button */}
          <button
            onClick={handleExport}
            disabled={loading || !trendsData}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Metrics Summary */}
      {!loading && !error && trendsData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-sm text-gray-600 mb-1">Total Sales</div>
            <div className="text-2xl font-bold text-blue-600">
              ${totalSales.toLocaleString()}
            </div>
          </div>
          
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
            <div className="text-sm text-gray-600 mb-1">Average per Period</div>
            <div className="text-2xl font-bold text-purple-600">
              ${Number(averageSales).toLocaleString()}
            </div>
          </div>
          
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="text-sm text-gray-600 mb-1">Recent Growth</div>
            <div className={`text-2xl font-bold ${growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {growth >= 0 ? '+' : ''}{growth}%
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="h-80 bg-gray-100 rounded-lg animate-pulse flex items-center justify-center">
          <div className="text-gray-500">Loading sales trends...</div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="h-80 bg-red-50 rounded-lg flex flex-col items-center justify-center gap-4">
          <div className="text-red-600 font-medium">{error}</div>
          <button
            onClick={loadTrends}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Chart */}
      {!loading && !error && chartData && chartData.length > 0 && (
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="period" 
                label={{ value: 'Period', position: 'insideBottom', offset: -5 }}
              />
              <YAxis 
                label={{ value: 'Sales ($)', angle: -90, position: 'insideLeft' }}
                tickFormatter={(value) => `$${value.toLocaleString()}`}
              />
              <Tooltip 
                formatter={(value) => `$${value.toLocaleString()}`}
                labelStyle={{ color: '#000' }}
              />
              <Bar 
                dataKey="sales" 
                fill="rgba(59, 130, 246, 0.7)" 
                stroke="rgb(59, 130, 246)"
                strokeWidth={2}
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default SalesTrendsChart;
