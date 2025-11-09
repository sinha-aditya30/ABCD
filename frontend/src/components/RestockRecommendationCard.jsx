/**
 * RestockRecommendationCard Component
 * 
 * Displays restock recommendations with ability to create purchase orders.
 * 
 * API Endpoints:
 * - GET /api/analytics/restock -> { recommendations: [{ sku, name, needed_qty, reason }] }
 * - POST /api/po/create -> { sku, qty }
 * 
 * Features:
 * - Sorted list of items to reorder
 * - Summary card showing total items and quantity
 * - Create PO button for each recommendation
 * - Success/error toast notifications
 * - Loading and error states
 * - Export to CSV functionality
 */

import React, { useState, useEffect } from 'react';
import { getRestockRecommendations, createPO } from '../lib/apiAnalytics';
import { exportRestockToCSV } from '../utils/csvExport';

const RestockRecommendationCard = ({ onPOCreated }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [creatingPOs, setCreatingPOs] = useState(new Set());
  const [toast, setToast] = useState(null);

  useEffect(() => {
    loadRecommendations();
  }, []);

  const loadRecommendations = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await getRestockRecommendations();
      // Sort by needed_qty descending (highest priority first)
      const sorted = (data.recommendations || []).sort((a, b) => b.needed_qty - a.needed_qty);
      setRecommendations(sorted);
    } catch (err) {
      setError('Failed to load restock recommendations');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleCreatePO = async (recommendation) => {
    const { sku, needed_qty } = recommendation;
    
    // Add to creating set
    setCreatingPOs(prev => new Set(prev).add(sku));

    try {
      const result = await createPO(sku, needed_qty);
      
      if (result.success) {
        showToast(`Purchase order created: ${result.po_id}`, 'success');
        
        // Callback to parent component (e.g., to refresh PO panel)
        if (onPOCreated) {
          onPOCreated({ sku, qty: needed_qty, po_id: result.po_id });
        }
        
        // Remove from recommendations list (optimistic update)
        setRecommendations(prev => prev.filter(r => r.sku !== sku));
      } else {
        showToast(result.message || 'Failed to create purchase order', 'error');
      }
    } catch (err) {
      showToast('Error creating purchase order', 'error');
      console.error(err);
    } finally {
      setCreatingPOs(prev => {
        const newSet = new Set(prev);
        newSet.delete(sku);
        return newSet;
      });
    }
  };

  const handleExport = () => {
    if (recommendations.length > 0) {
      exportRestockToCSV(recommendations);
      showToast('Exported to CSV', 'success');
    }
  };

  // Calculate totals
  const totalItems = recommendations.length;
  const totalQuantity = recommendations.reduce((sum, rec) => sum + rec.needed_qty, 0);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-800">Restock Recommendations</h2>
        
        <div className="flex gap-3 mt-4 md:mt-0">
          <button
            onClick={loadRecommendations}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          
          <button
            onClick={handleExport}
            disabled={loading || recommendations.length === 0}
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
          <div className="h-24 bg-gray-100 rounded-lg animate-pulse" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-lg animate-pulse" />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 rounded-lg p-6 flex flex-col items-center justify-center gap-4">
          <div className="text-red-600 font-medium">{error}</div>
          <button
            onClick={loadRecommendations}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Content */}
      {!loading && !error && (
        <>
          {/* Summary Card */}
          {recommendations.length > 0 && (
            <div className="mb-6 p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-200">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Total Items to Restock</div>
                  <div className="text-3xl font-bold text-orange-600">{totalItems}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Combined Quantity Needed</div>
                  <div className="text-3xl font-bold text-red-600">{totalQuantity}</div>
                </div>
              </div>
            </div>
          )}

          {/* Recommendations List */}
          {recommendations.length === 0 ? (
            <div className="text-center py-8 text-gray-500 bg-green-50 rounded-lg border border-green-200">
              <div className="text-lg font-medium text-green-700 mb-2">
                ✓ All items are well stocked!
              </div>
              <div className="text-sm text-gray-600">
                No restock recommendations at this time.
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {recommendations.map((rec) => {
                const isCreating = creatingPOs.has(rec.sku);
                
                return (
                  <div
                    key={rec.sku}
                    className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                      {/* Item Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-semibold text-gray-900">{rec.name}</span>
                          <span className="text-sm text-gray-500 font-mono">{rec.sku}</span>
                        </div>
                        
                        <div className="flex flex-col md:flex-row md:items-center gap-2 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="text-gray-600">Needed Quantity:</span>
                            <span className="px-2 py-1 bg-orange-100 text-orange-700 font-semibold rounded">
                              {rec.needed_qty} units
                            </span>
                          </div>
                          
                          <div className="hidden md:block text-gray-300">|</div>
                          
                          <div className="flex items-center gap-2">
                            <span className="text-gray-600">Reason:</span>
                            <span className="text-gray-700">{rec.reason}</span>
                          </div>
                        </div>
                      </div>

                      {/* Action Button */}
                      <div>
                        <button
                          onClick={() => handleCreatePO(rec)}
                          disabled={isCreating}
                          className={`px-4 py-2 rounded-md font-medium transition-colors whitespace-nowrap ${
                            isCreating
                              ? 'bg-blue-300 text-white cursor-wait'
                              : 'bg-blue-600 text-white hover:bg-blue-700'
                          }`}
                        >
                          {isCreating ? 'Creating...' : 'Create PO'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default RestockRecommendationCard;
