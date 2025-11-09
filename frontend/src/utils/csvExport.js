/**
 * CSV Export Utility
 * 
 * Provides functions to export analytics data to CSV format
 */

/**
 * Convert JSON data to CSV format
 * @param {Array<object>} data - Array of objects to convert
 * @param {Array<string>} headers - Column headers
 * @returns {string} CSV formatted string
 */
function jsonToCSV(data, headers) {
  if (!data || data.length === 0) {
    return '';
  }

  // Create header row
  const headerRow = headers.join(',');

  // Create data rows
  const dataRows = data.map(row => {
    return headers.map(header => {
      const value = row[header] || '';
      // Escape commas and quotes
      const escaped = String(value).replace(/"/g, '""');
      return escaped.includes(',') ? `"${escaped}"` : escaped;
    }).join(',');
  });

  return [headerRow, ...dataRows].join('\n');
}

/**
 * Download CSV file
 * @param {string} csvContent - CSV formatted string
 * @param {string} filename - Name of the file to download
 */
function downloadCSV(csvContent, filename) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    // Create a link to the file
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

/**
 * Export forecast data to CSV
 * @param {object} forecastData - { sku, labels, actual, predicted }
 * @param {string} sku - SKU identifier
 */
export function exportForecastToCSV(forecastData, sku) {
  const data = forecastData.labels.map((date, index) => ({
    date,
    actual: forecastData.actual[index] || '',
    predicted: forecastData.predicted[index] || '',
  }));

  const csv = jsonToCSV(data, ['date', 'actual', 'predicted']);
  downloadCSV(csv, `forecast_${sku}_${new Date().toISOString().split('T')[0]}.csv`);
}

/**
 * Export threshold adjustments to CSV
 * @param {Array<object>} adjustments - Array of threshold adjustment objects
 */
export function exportThresholdsToCSV(adjustments) {
  const csv = jsonToCSV(adjustments, ['sku', 'name', 'current', 'recommended', 'reason']);
  downloadCSV(csv, `threshold_adjustments_${new Date().toISOString().split('T')[0]}.csv`);
}

/**
 * Export restock recommendations to CSV
 * @param {Array<object>} recommendations - Array of restock recommendation objects
 */
export function exportRestockToCSV(recommendations) {
  const csv = jsonToCSV(recommendations, ['sku', 'name', 'needed_qty', 'reason']);
  downloadCSV(csv, `restock_recommendations_${new Date().toISOString().split('T')[0]}.csv`);
}

/**
 * Export sales trends to CSV
 * @param {object} salesData - { labels, sales }
 */
export function exportSalesTrendsToCSV(salesData) {
  const data = salesData.labels.map((label, index) => ({
    period: label,
    sales: salesData.sales[index] || '',
  }));

  const csv = jsonToCSV(data, ['period', 'sales']);
  downloadCSV(csv, `sales_trends_${new Date().toISOString().split('T')[0]}.csv`);
}

/**
 * Export category forecast to CSV
 * @param {Array<object>} categories - Array of category forecast objects
 */
export function exportCategoryForecastToCSV(categories) {
  const csv = jsonToCSV(categories, ['category', 'predicted', 'actual']);
  downloadCSV(csv, `category_forecast_${new Date().toISOString().split('T')[0]}.csv`);
}

export default {
  exportForecastToCSV,
  exportThresholdsToCSV,
  exportRestockToCSV,
  exportSalesTrendsToCSV,
  exportCategoryForecastToCSV,
};
