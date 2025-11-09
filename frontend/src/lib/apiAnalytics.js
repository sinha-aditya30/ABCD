/**
 * API Client for Analytics Engine
 * 
 * Provides functions to fetch analytics data from backend.
 * Falls back to mock data if API calls fail or backend is unavailable.
 * 
 * Endpoints:
 * - GET /api/analytics/forecast?sku=SKU&range=30
 * - GET /api/analytics/thresholds
 * - POST /api/thresholds/update
 * - GET /api/analytics/restock
 * - POST /api/po/create
 * - GET /api/analytics/sales_trends?range=30
 * - GET /api/analytics/insights
 * - GET /api/analytics/category_forecast
 */

const API_BASE_URL = 'http://localhost:5000';

// Mock data for fallback
const mockData = {
  forecast: {
    "sku": "INT-001",
    "labels": ["2025-11-01", "2025-11-02", "2025-11-03", "2025-11-04", "2025-11-05", "2025-11-06", "2025-11-07"],
    "actual": [10, 12, 8, 15, 13, 11, 14],
    "predicted": [11, 13, 9, 14, 12, 10, 15]
  },
  thresholds: {
    "adjustments": [
      { "sku": "INT-001", "name": "Chips", "current": 50, "recommended": 65, "reason": "Increased demand trend" },
      { "sku": "INT-002", "name": "Soda", "current": 100, "recommended": 85, "reason": "Decreased demand trend" },
      { "sku": "INT-003", "name": "Candy", "current": 30, "recommended": 45, "reason": "Seasonal demand spike" },
      { "sku": "INT-004", "name": "Water", "current": 150, "recommended": 175, "reason": "High turnover rate" }
    ]
  },
  restock: {
    "recommendations": [
      { "sku": "INT-001", "name": "Chips", "needed_qty": 50, "reason": "Below threshold, high predicted demand" },
      { "sku": "INT-003", "name": "Candy", "needed_qty": 30, "reason": "Seasonal demand spike expected" },
      { "sku": "INT-005", "name": "Cookies", "needed_qty": 25, "reason": "Low stock level" },
      { "sku": "INT-007", "name": "Energy Drinks", "needed_qty": 40, "reason": "Predicted demand increase" }
    ]
  },
  salesTrends: {
    "labels": ["Week 1", "Week 2", "Week 3", "Week 4"],
    "sales": [1200, 1350, 1280, 1450]
  },
  insights: {
    "insight": "Chips sales increasing by 20% on weekends — recommend increasing reorder quantity by 25%. Water demand spikes during afternoon hours (2-4 PM)."
  },
  categoryForecast: {
    "categories": [
      { "category": "Beverages", "predicted": 2200, "actual": 2100 },
      { "category": "Snacks", "predicted": 1800, "actual": 1850 },
      { "category": "Candy", "predicted": 950, "actual": 920 },
      { "category": "Health", "predicted": 650, "actual": 680 }
    ]
  }
};

/**
 * Fetch with fallback to mock data
 * @param {string} url - API endpoint URL
 * @param {object} options - fetch options
 * @param {object} fallbackData - mock data to return on failure
 * @returns {Promise<object>}
 */
async function fetchWithFallback(url, options = {}, fallbackData = {}) {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      console.warn(`API request failed: ${response.status} ${response.statusText}. Using mock data.`);
      return fallbackData;
    }

    return await response.json();
  } catch (error) {
    console.warn(`API request error: ${error.message}. Using mock data.`);
    return fallbackData;
  }
}

/**
 * Get demand forecast for a specific SKU
 * @param {string} sku - SKU identifier
 * @param {number} range - Number of days (7, 30, 90)
 * @returns {Promise<object>} { sku, labels, actual, predicted }
 */
export async function getForecast(sku, range = 30) {
  const url = `${API_BASE_URL}/api/analytics/forecast?sku=${sku}&range=${range}`;
  return fetchWithFallback(url, {}, { ...mockData.forecast, sku });
}

/**
 * Get threshold adjustment recommendations
 * @returns {Promise<object>} { adjustments: [{ sku, name, current, recommended, reason }] }
 */
export async function getThresholdAdjustments() {
  const url = `${API_BASE_URL}/api/analytics/thresholds`;
  return fetchWithFallback(url, {}, mockData.thresholds);
}

/**
 * Update threshold for a specific SKU
 * @param {string} sku - SKU identifier
 * @param {number} newThreshold - New threshold value
 * @returns {Promise<object>} { success, message, sku, threshold }
 */
export async function updateThreshold(sku, newThreshold) {
  const url = `${API_BASE_URL}/api/thresholds/update`;
  const fallback = { success: true, message: "Threshold updated (mock)", sku, threshold: newThreshold };
  
  return fetchWithFallback(
    url,
    {
      method: 'POST',
      body: JSON.stringify({ sku, newThreshold }),
    },
    fallback
  );
}

/**
 * Get restock recommendations
 * @returns {Promise<object>} { recommendations: [{ sku, name, needed_qty, reason }] }
 */
export async function getRestockRecommendations() {
  const url = `${API_BASE_URL}/api/analytics/restock`;
  return fetchWithFallback(url, {}, mockData.restock);
}

/**
 * Create purchase order for a SKU
 * @param {string} sku - SKU identifier
 * @param {number} qty - Quantity to order
 * @returns {Promise<object>} { success, message, po_id }
 */
export async function createPO(sku, qty) {
  const url = `${API_BASE_URL}/api/po/create`;
  const fallback = { 
    success: true, 
    message: "Purchase order created (mock)", 
    po_id: `PO-${Date.now()}` 
  };
  
  return fetchWithFallback(
    url,
    {
      method: 'POST',
      body: JSON.stringify({ sku, qty }),
    },
    fallback
  );
}

/**
 * Get sales trends over time
 * @param {number} range - Number of days (7, 30, 90)
 * @returns {Promise<object>} { labels, sales }
 */
export async function getSalesTrends(range = 30) {
  const url = `${API_BASE_URL}/api/analytics/sales_trends?range=${range}`;
  return fetchWithFallback(url, {}, mockData.salesTrends);
}

/**
 * Get AI-generated insights
 * @returns {Promise<object>} { insight }
 */
export async function getInsights() {
  const url = `${API_BASE_URL}/api/analytics/insights`;
  return fetchWithFallback(url, {}, mockData.insights);
}

/**
 * Get category-level forecast
 * @returns {Promise<object>} { categories: [{ category, predicted, actual }] }
 */
export async function getCategoryForecast() {
  const url = `${API_BASE_URL}/api/analytics/category_forecast`;
  return fetchWithFallback(url, {}, mockData.categoryForecast);
}

export default {
  getForecast,
  getThresholdAdjustments,
  updateThreshold,
  getRestockRecommendations,
  createPO,
  getSalesTrends,
  getInsights,
  getCategoryForecast,
};
