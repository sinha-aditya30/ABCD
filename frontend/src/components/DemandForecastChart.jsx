/**
 * DemandForecastChart Component
 * 
 * Displays a line chart comparing predicted vs actual demand for a selected SKU.
 * 
 * API Endpoint: GET /api/analytics/forecast?sku=SKU&range=30
 * Response: { sku, labels: [...dates], actual: [...numbers], predicted: [...numbers] }
 * 
 * Features:
 * - SKU selection dropdown
 * - Date range selection (7, 30, 90 days)
 * - Line chart with legend and tooltips
 * - RMSE accuracy metric display
 * - Loading skeleton and error states
 * - Export to CSV functionality
 */

import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getForecast } from '../lib/apiAnalytics';
import { exportForecastToCSV } from '../utils/csvExport';

const DemandForecastChart = ({ availableSkus = ['INT-001', 'INT-002', 'INT-003', 'INT-004', 'INT-005'] }) => {
  const [selectedSku, setSelectedSku] = useState(availableSkus[0]);
  const [dateRange, setDateRange] = useState(30);
  const [forecastData, setForecastData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rmse, setRmse] = useState(null);

  useEffect(() => {
    loadForecast();
  }, [selectedSku, dateRange]);

  const loadForecast = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await getForecast(selectedSku, dateRange);
      setForecastData(data);
      
      // Calculate RMSE (Root Mean Square Error)
      if (data.actual && data.predicted) {
        const squaredErrors = data.actual.map((actual, i) => 
          Math.pow(actual - data.predicted[i], 2)
        );
        const mse = squaredErrors.reduce((a, b) => a + b, 0) / squaredErrors.length;
        setRmse(Math.sqrt(mse).toFixed(2));
      }
    } catch (err) {
      setError('Failed to load forecast data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (forecastData) {
      exportForecastToCSV(forecastData, selectedSku);
    }
  };

  // Transform data for Recharts
  const chartData = forecastData ? forecastData.labels.map((date, index) => ({
    date,
    actual: forecastData.actual[index],
    predicted: forecastData.predicted[index],
  })) : [];

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header with controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <h2 className="text-xl font-semibold text-gray-800">Demand Forecast</h2>
        
        <div className="flex flex-wrap gap-3">
          {/* SKU Selection */}
          <select
            value={selectedSku}
            onChange={(e) => setSelectedSku(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          >
            {availableSkus.map((sku) => (
              <option key={sku} value={sku}>
                {sku}
              </option>
            ))}
          </select>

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
            disabled={loading || !forecastData}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="h-80 bg-gray-100 rounded-lg animate-pulse flex items-center justify-center">
          <div className="text-gray-500">Loading forecast data...</div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="h-80 bg-red-50 rounded-lg flex flex-col items-center justify-center gap-4">
          <div className="text-red-600 font-medium">{error}</div>
          <button
            onClick={loadForecast}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Chart */}
      {!loading && !error && chartData && chartData.length > 0 && (
        <>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  label={{ value: 'Date', position: 'insideBottom', offset: -5 }}
                />
                <YAxis 
                  label={{ value: 'Units', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip 
                  formatter={(value) => `${value} units`}
                  labelStyle={{ color: '#000' }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="actual" 
                  stroke="rgb(59, 130, 246)" 
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Actual Demand"
                />
                <Line 
                  type="monotone" 
                  dataKey="predicted" 
                  stroke="rgb(16, 185, 129)" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Predicted Demand"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* RMSE Metric */}
          {rmse && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  Forecast Accuracy (RMSE):
                </span>
                <span className="text-lg font-bold text-blue-600">
                  {rmse} units
                </span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Lower RMSE indicates better prediction accuracy
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DemandForecastChart;
