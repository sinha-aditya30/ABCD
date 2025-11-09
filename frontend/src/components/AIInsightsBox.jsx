/**
 * AIInsightsBox Component
 * 
 * Displays human-readable AI-generated insights about inventory and sales patterns.
 * 
 * API Endpoint: GET /api/analytics/insights
 * Response: { insight: "..." }
 * 
 * Features:
 * - Textual insights display
 * - Refresh button to re-fetch insights
 * - Loading and error states
 * - Timestamp of last update
 * - Multiple insights support
 */

import React, { useState, useEffect } from 'react';
import { getInsights } from '../lib/apiAnalytics';

const AIInsightsBox = () => {
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    loadInsights();
  }, []);

  const loadInsights = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await getInsights();
      setInsight(data.insight);
      setLastUpdated(new Date());
    } catch (err) {
      setError('Failed to load AI insights');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date) => {
    if (!date) return '';
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  // Split insights into multiple points if separated by periods or bullets
  const insightPoints = insight 
    ? insight.split(/\.\s+(?=[A-Z])/).filter(point => point.trim().length > 0)
    : [];

  return (
    <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-lg shadow-md p-6 border border-purple-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-3">
        <div className="flex items-center gap-2">
          <svg 
            className="w-6 h-6 text-purple-600" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" 
            />
          </svg>
          <h2 className="text-xl font-semibold text-gray-800">AI Insights</h2>
        </div>
        
        <button
          onClick={loadInsights}
          disabled={loading}
          className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
        >
          <svg 
            className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
            />
          </svg>
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="space-y-3">
          <div className="h-4 bg-purple-200 rounded animate-pulse w-3/4" />
          <div className="h-4 bg-purple-200 rounded animate-pulse w-full" />
          <div className="h-4 bg-purple-200 rounded animate-pulse w-5/6" />
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 rounded-lg p-4 flex flex-col items-center justify-center gap-3 border border-red-200">
          <div className="text-red-600 font-medium">{error}</div>
          <button
            onClick={loadInsights}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Insights Content */}
      {!loading && !error && insight && (
        <>
          <div className="space-y-3 mb-4">
            {insightPoints.map((point, index) => (
              <div 
                key={index}
                className="flex gap-3 p-3 bg-white bg-opacity-70 rounded-lg border border-purple-200"
              >
                <div className="flex-shrink-0 mt-1">
                  <svg 
                    className="w-5 h-5 text-purple-600" 
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                  >
                    <path 
                      fillRule="evenodd" 
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
                      clipRule="evenodd" 
                    />
                  </svg>
                </div>
                <p className="text-gray-800 leading-relaxed">
                  {point.trim()}{point.trim().endsWith('.') ? '' : '.'}
                </p>
              </div>
            ))}
          </div>

          {/* Last Updated Timestamp */}
          {lastUpdated && (
            <div className="text-xs text-gray-500 text-right">
              Last updated: {formatTime(lastUpdated)}
            </div>
          )}
        </>
      )}

      {/* Empty State */}
      {!loading && !error && !insight && (
        <div className="text-center py-6 text-gray-500">
          <svg 
            className="w-12 h-12 mx-auto mb-3 text-gray-400" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
            />
          </svg>
          <p>No insights available at this time.</p>
        </div>
      )}
    </div>
  );
};

export default AIInsightsBox;
