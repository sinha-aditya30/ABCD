/**
 * CategoryForecastChart Component
 * 
 * Displays category-level forecast comparison (predicted vs actual) in a grouped bar chart.
 * 
 * API Endpoint: GET /api/analytics/category_forecast
 * Response: { categories: [{ category, predicted, actual }] }
 * 
 * Features:
 * - Grouped bar chart by category
 * - Comparison of predicted vs actual demand
 * - Accuracy metric per category
 * - Total forecast accuracy
 * - Export to CSV functionality
 */

import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getCategoryForecast } from '../lib/apiAnalytics';
import { exportCategoryForecastToCSV } from '../utils/csvExport';

const CategoryForecastChart = () => {
  const [categoryData, setCategoryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadCategoryForecast();
  }, []);

  const loadCategoryForecast = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await getCategoryForecast();
      setCategoryData(data);
    } catch (err) {
      setError('Failed to load category forecast');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (categoryData?.categories) {
      exportCategoryForecastToCSV(categoryData.categories);
    }
  };

  // Calculate accuracy metrics
  const calculateAccuracy = (predicted, actual) => {
    if (predicted === 0) return 0;
    const error = Math.abs(predicted - actual);
    const accuracy = 100 - (error / predicted) * 100;
    return Math.max(0, accuracy).toFixed(1);
  };

  const overallAccuracy = categoryData?.categories?.length > 0
    ? (categoryData.categories.reduce((sum, cat) => 
        sum + parseFloat(calculateAccuracy(cat.predicted, cat.actual)), 0
      ) / categoryData.categories.length).toFixed(1)
    : 0;

  // chartData is already in the right format for Recharts
  const chartData = categoryData?.categories || [];

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header with controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <h2 className="text-xl font-semibold text-gray-800">Category Forecast</h2>
        
        <div className="flex flex-wrap gap-3">
          <button
            onClick={loadCategoryForecast}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          
          <button
            onClick={handleExport}
            disabled={loading || !categoryData}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Overall Accuracy Metric */}
      {!loading && !error && categoryData && (
        <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              Overall Forecast Accuracy:
            </span>
            <span className="text-2xl font-bold text-green-600">
              {overallAccuracy}%
            </span>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="h-80 bg-gray-100 rounded-lg animate-pulse flex items-center justify-center">
          <div className="text-gray-500">Loading category forecast...</div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="h-80 bg-red-50 rounded-lg flex flex-col items-center justify-center gap-4">
          <div className="text-red-600 font-medium">{error}</div>
          <button
            onClick={loadCategoryForecast}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Chart */}
      {!loading && !error && chartData && chartData.length > 0 && (
        <>
          <div className="h-80 mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="category" 
                  label={{ value: 'Category', position: 'insideBottom', offset: -5 }}
                />
                <YAxis 
                  label={{ value: 'Units', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip 
                  formatter={(value) => `${value.toLocaleString()} units`}
                  labelStyle={{ color: '#000' }}
                />
                <Legend />
                <Bar 
                  dataKey="predicted" 
                  fill="rgba(16, 185, 129, 0.7)" 
                  stroke="rgb(16, 185, 129)"
                  strokeWidth={2}
                  radius={[6, 6, 0, 0]}
                  name="Predicted"
                />
                <Bar 
                  dataKey="actual" 
                  fill="rgba(59, 130, 246, 0.7)" 
                  stroke="rgb(59, 130, 246)"
                  strokeWidth={2}
                  radius={[6, 6, 0, 0]}
                  name="Actual"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Category Details Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-4 py-2 text-left font-semibold text-gray-700">Category</th>
                  <th className="px-4 py-2 text-right font-semibold text-gray-700">Predicted</th>
                  <th className="px-4 py-2 text-right font-semibold text-gray-700">Actual</th>
                  <th className="px-4 py-2 text-right font-semibold text-gray-700">Variance</th>
                  <th className="px-4 py-2 text-right font-semibold text-gray-700">Accuracy</th>
                </tr>
              </thead>
              <tbody>
                {categoryData.categories.map((category) => {
                  const variance = category.actual - category.predicted;
                  const accuracy = calculateAccuracy(category.predicted, category.actual);
                  
                  return (
                    <tr key={category.category} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="px-4 py-2 font-medium text-gray-900">{category.category}</td>
                      <td className="px-4 py-2 text-right text-green-600">
                        {category.predicted.toLocaleString()}
                      </td>
                      <td className="px-4 py-2 text-right text-blue-600">
                        {category.actual.toLocaleString()}
                      </td>
                      <td className={`px-4 py-2 text-right font-medium ${
                        variance >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {variance >= 0 ? '+' : ''}{variance.toLocaleString()}
                      </td>
                      <td className="px-4 py-2 text-right">
                        <span className={`px-2 py-1 rounded ${
                          accuracy >= 90 
                            ? 'bg-green-100 text-green-700' 
                            : accuracy >= 80 
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {accuracy}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default CategoryForecastChart;
