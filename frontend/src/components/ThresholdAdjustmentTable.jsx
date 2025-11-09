/**
 * ThresholdAdjustmentTable Component
 * 
 * Displays a table of threshold adjustment recommendations with ability to apply changes.
 * 
 * API Endpoints:
 * - GET /api/analytics/thresholds -> { adjustments: [{ sku, name, current, recommended, reason }] }
 * - POST /api/thresholds/update -> { sku, newThreshold }
 * 
 * Features:
 * - Table showing current vs recommended thresholds
 * - Delta calculation (difference between current and recommended)
 * - Apply button for each row to update threshold
 * - Optimistic UI updates
 * - Success/error toast notifications
 * - Loading states and error handling
 * - Export to CSV functionality
 */

import React, { useState, useEffect } from 'react';
import { getThresholdAdjustments, updateThreshold } from '../lib/apiAnalytics';
import { exportThresholdsToCSV } from '../utils/csvExport';

const ThresholdAdjustmentTable = ({ onUpdate }) => {
  const [adjustments, setAdjustments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingSkus, setUpdatingSkus] = useState(new Set());
  const [toast, setToast] = useState(null);

  useEffect(() => {
    loadAdjustments();
  }, []);

  const loadAdjustments = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await getThresholdAdjustments();
      setAdjustments(data.adjustments || []);
    } catch (err) {
      setError('Failed to load threshold adjustments');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleApply = async (adjustment) => {
    const { sku, recommended } = adjustment;
    
    // Add to updating set
    setUpdatingSkus(prev => new Set(prev).add(sku));

    // Optimistic update
    setAdjustments(prev =>
      prev.map(adj =>
        adj.sku === sku
          ? { ...adj, current: recommended }
          : adj
      )
    );

    try {
      const result = await updateThreshold(sku, recommended);
      
      if (result.success) {
        showToast(`Threshold updated for ${sku}`, 'success');
        
        // Callback to parent component
        if (onUpdate) {
          onUpdate({ sku, threshold: recommended });
        }
        
        // Reload to get fresh data
        await loadAdjustments();
      } else {
        // Revert optimistic update on failure
        await loadAdjustments();
        showToast(result.message || 'Failed to update threshold', 'error');
      }
    } catch (err) {
      // Revert optimistic update on error
      await loadAdjustments();
      showToast('Error updating threshold', 'error');
      console.error(err);
    } finally {
      setUpdatingSkus(prev => {
        const newSet = new Set(prev);
        newSet.delete(sku);
        return newSet;
      });
    }
  };

  const handleExport = () => {
    if (adjustments.length > 0) {
      exportThresholdsToCSV(adjustments);
      showToast('Exported to CSV', 'success');
    }
  };

  const calculateDelta = (current, recommended) => {
    const delta = recommended - current;
    const percentage = current > 0 ? ((delta / current) * 100).toFixed(1) : 0;
    return { delta, percentage };
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Threshold Adjustments</h2>
        
        <div className="flex gap-3 mt-4 md:mt-0">
          <button
            onClick={loadAdjustments}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          
          <button
            onClick={handleExport}
            disabled={loading || adjustments.length === 0}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`mb-4 p-4 rounded-lg ${
            toast.type === 'success'
              ? 'bg-green-100 text-green-800 border border-green-200'
              : toast.type === 'error'
              ? 'bg-red-100 text-red-800 border border-red-200'
              : 'bg-blue-100 text-blue-800 border border-blue-200'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 rounded-lg p-6 flex flex-col items-center justify-center gap-4">
          <div className="text-red-600 font-medium">{error}</div>
          <button
            onClick={loadAdjustments}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Table */}
      {!loading && !error && (
        <>
          {adjustments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No threshold adjustments recommended at this time.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">SKU</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Current</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Recommended</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">Delta</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Reason</th>
                    <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {adjustments.map((adjustment) => {
                    const { delta, percentage } = calculateDelta(
                      adjustment.current,
                      adjustment.recommended
                    );
                    const isUpdating = updatingSkus.has(adjustment.sku);
                    const isChanged = adjustment.current === adjustment.recommended;

                    return (
                      <tr
                        key={adjustment.sku}
                        className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">
                          {adjustment.sku}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {adjustment.name}
                        </td>
                        <td className="px-4 py-3 text-sm text-right text-gray-900">
                          {adjustment.current}
                        </td>
                        <td className="px-4 py-3 text-sm text-right font-medium text-blue-600">
                          {adjustment.recommended}
                        </td>
                        <td className="px-4 py-3 text-sm text-right">
                          <span
                            className={`inline-flex items-center ${
                              delta > 0
                                ? 'text-green-600'
                                : delta < 0
                                ? 'text-red-600'
                                : 'text-gray-600'
                            }`}
                          >
                            {delta > 0 ? '+' : ''}
                            {delta} ({percentage > 0 ? '+' : ''}
                            {percentage}%)
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {adjustment.reason}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => handleApply(adjustment)}
                            disabled={isUpdating || isChanged}
                            className={`px-3 py-1 text-sm rounded-md transition-colors ${
                              isChanged
                                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                : isUpdating
                                ? 'bg-blue-300 text-white cursor-wait'
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                          >
                            {isUpdating ? 'Applying...' : isChanged ? 'Applied' : 'Apply'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Summary */}
          {adjustments.length > 0 && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-600">
                <span className="font-medium">{adjustments.length}</span> threshold adjustments
                recommended
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ThresholdAdjustmentTable;
