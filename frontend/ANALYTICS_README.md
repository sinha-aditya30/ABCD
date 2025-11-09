# Analytics Engine - AIMS Dashboard

## Overview

The Analytics Engine is a comprehensive AI-powered module for the AIMS (Advanced Inventory Management System) dashboard. It provides demand forecasting, threshold optimization, restock recommendations, and sales analytics through an intuitive React-based interface.

## 📁 File Structure

```
frontend/src/
├── components/
│   ├── AnalyticsDashboard.jsx          # Main parent component
│   ├── DemandForecastChart.jsx         # Demand prediction visualization
│   ├── ThresholdAdjustmentTable.jsx    # Threshold optimization table
│   ├── RestockRecommendationCard.jsx   # Restock suggestions with PO creation
│   ├── SalesTrendsChart.jsx            # Sales trends over time
│   ├── AIInsightsBox.jsx               # AI-generated insights
│   └── CategoryForecastChart.jsx       # Category-level forecasting
├── lib/
│   └── apiAnalytics.js                 # API client with mock data fallback
└── utils/
    └── csvExport.js                    # CSV export utilities
```

## 🚀 Quick Start

### 1. Install Dependencies

**All dependencies are already installed!** Your project includes:
- React 18.3.1
- Recharts 2.15.4 (charting library)
- Tailwind CSS 3.4.4 (styling)
- TypeScript 5.2.2

No additional installations needed.

### 2. Import and Use

```jsx
import AnalyticsDashboard from './components/AnalyticsDashboard';

function App() {
  return (
    <AnalyticsDashboard 
      availableSkus={['INT-001', 'INT-002', 'INT-003']}
      onPOCreated={(poData) => console.log('PO Created:', poData)}
      onThresholdUpdate={(data) => console.log('Threshold Updated:', data)}
    />
  );
}
```

### 3. Configure Backend URL

Edit `src/lib/apiAnalytics.js`:

```javascript
const API_BASE_URL = 'http://localhost:5000'; // Change to your backend URL
```

## 📊 Components

### 1. **DemandForecastChart**
- **Purpose**: Visualizes predicted vs actual demand for selected SKUs
- **Features**:
  - SKU selection dropdown
  - Date range selection (7/30/90 days)
  - RMSE accuracy metric
  - CSV export
  - Loading and error states
- **API**: `GET /api/analytics/forecast?sku=SKU&range=30`
- **Response**:
  ```json
  {
    "sku": "INT-001",
    "labels": ["2025-11-01", "2025-11-02", ...],
    "actual": [10, 12, 8, ...],
    "predicted": [11, 13, 9, ...]
  }
  ```

### 2. **ThresholdAdjustmentTable**
- **Purpose**: Displays and applies threshold optimization recommendations
- **Features**:
  - Current vs recommended thresholds
  - Delta calculation with percentages
  - One-click apply for each SKU
  - Optimistic UI updates
  - Toast notifications
  - CSV export
- **APIs**:
  - `GET /api/analytics/thresholds`
  - `POST /api/thresholds/update`
- **Response**:
  ```json
  {
    "adjustments": [
      {
        "sku": "INT-001",
        "name": "Chips",
        "current": 50,
        "recommended": 65,
        "reason": "Increased demand trend"
      }
    ]
  }
  ```

### 3. **RestockRecommendationCard**
- **Purpose**: Lists items needing restock with PO creation capability
- **Features**:
  - Sorted by priority (needed quantity)
  - Summary card (total items & quantity)
  - Create PO button for each item
  - Success/error notifications
  - CSV export
- **APIs**:
  - `GET /api/analytics/restock`
  - `POST /api/po/create`
- **Response**:
  ```json
  {
    "recommendations": [
      {
        "sku": "INT-001",
        "name": "Chips",
        "needed_qty": 50,
        "reason": "Below threshold, high predicted demand"
      }
    ]
  }
  ```

### 4. **SalesTrendsChart**
- **Purpose**: Visualizes sales trends over time
- **Features**:
  - Bar chart visualization
  - Date range selection
  - Total sales metric
  - Average per period
  - Growth percentage
  - CSV export
- **API**: `GET /api/analytics/sales_trends?range=30`
- **Response**:
  ```json
  {
    "labels": ["Week 1", "Week 2", "Week 3", "Week 4"],
    "sales": [1200, 1350, 1280, 1450]
  }
  ```

### 5. **AIInsightsBox**
- **Purpose**: Displays AI-generated textual insights
- **Features**:
  - Multiple insight points
  - Refresh button
  - Timestamp of last update
  - Clean, readable layout
- **API**: `GET /api/analytics/insights`
- **Response**:
  ```json
  {
    "insight": "Chips sales increasing by 20% on weekends — recommend increasing reorder quantity by 25%."
  }
  ```

### 6. **CategoryForecastChart**
- **Purpose**: Category-level forecast comparison
- **Features**:
  - Grouped bar chart
  - Accuracy metrics per category
  - Overall accuracy percentage
  - Detailed comparison table
  - CSV export
- **API**: `GET /api/analytics/category_forecast`
- **Response**:
  ```json
  {
    "categories": [
      {
        "category": "Beverages",
        "predicted": 2200,
        "actual": 2100
      }
    ]
  }
  ```

## 🔌 API Integration

### Backend Endpoints Required

| Endpoint | Method | Purpose | Request | Response |
|----------|--------|---------|---------|----------|
| `/api/analytics/forecast` | GET | Get demand forecast | `?sku=SKU&range=30` | Forecast data |
| `/api/analytics/thresholds` | GET | Get threshold recommendations | - | Adjustments list |
| `/api/thresholds/update` | POST | Update threshold | `{sku, newThreshold}` | Success status |
| `/api/analytics/restock` | GET | Get restock recommendations | - | Recommendations list |
| `/api/po/create` | POST | Create purchase order | `{sku, qty}` | PO ID and status |
| `/api/analytics/sales_trends` | GET | Get sales trends | `?range=30` | Sales data |
| `/api/analytics/insights` | GET | Get AI insights | - | Insight text |
| `/api/analytics/category_forecast` | GET | Get category forecast | - | Category data |

### Mock Data Mode

If backend endpoints are unavailable, all components automatically use mock data from `apiAnalytics.js`. This allows the dashboard to work out-of-the-box for demos and reviews.

## 🎨 Styling

The dashboard uses Tailwind CSS for styling. Key design features:

- **Responsive**: Mobile-first design with grid layout
- **Loading States**: Animated skeletons during data fetch
- **Error States**: Clear error messages with retry buttons
- **Tooltips**: Chart.js tooltips for detailed data inspection
- **Toast Notifications**: User feedback for actions
- **Color Coding**:
  - Blue: Primary actions and actual data
  - Green: Predicted data and success states
  - Red/Orange: Warnings and restock alerts
  - Purple: AI insights and premium features

## 📤 Export Functionality

All components support CSV export via the `csvExport.js` utility:

```javascript
import { exportForecastToCSV } from '../utils/csvExport';

// Export forecast data
exportForecastToCSV(forecastData, 'INT-001');
```

Available export functions:
- `exportForecastToCSV(data, sku)`
- `exportThresholdsToCSV(adjustments)`
- `exportRestockToCSV(recommendations)`
- `exportSalesTrendsToCSV(salesData)`
- `exportCategoryForecastToCSV(categories)`

## 🔧 Configuration

### API Base URL

Update in `lib/apiAnalytics.js`:
```javascript
const API_BASE_URL = 'http://localhost:5000';
```

### Available SKUs

Pass as prop to AnalyticsDashboard:
```jsx
<AnalyticsDashboard 
  availableSkus={['INT-001', 'INT-002', 'INT-003']} 
/>
```

### Component Visibility

Use the "Show all components" toggle in the dashboard header to hide/show nice-to-have components (Sales Trends, AI Insights, Category Forecast).

## 🎯 Usage Examples

### Example 1: Integrate into Main Dashboard

```jsx
import React from 'react';
import AnalyticsDashboard from './components/AnalyticsDashboard';

function MainDashboard() {
  const handlePOCreated = (poData) => {
    // Refresh purchase orders panel
    console.log('New PO:', poData.po_id);
    refreshPurchaseOrders();
  };

  const handleThresholdUpdate = (data) => {
    // Refresh inventory table
    console.log('Threshold updated for:', data.sku);
    refreshInventory();
  };

  return (
    <div>
      <AnalyticsDashboard
        availableSkus={inventory.map(item => item.sku)}
        onPOCreated={handlePOCreated}
        onThresholdUpdate={handleThresholdUpdate}
      />
    </div>
  );
}
```

### Example 2: Standalone Analytics Page

```jsx
import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AnalyticsDashboard from './components/AnalyticsDashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/analytics" element={<AnalyticsDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
```

## 🧪 Testing

### Test with Mock Data

1. No backend required - components use mock data automatically
2. All features work including:
   - Chart rendering
   - Button clicks
   - CSV exports
   - Toast notifications

### Test with Real Backend

1. Start backend server on `http://localhost:5000`
2. Ensure all API endpoints are implemented
3. Components will automatically use real data

## 🐛 Troubleshooting

### Charts Not Rendering

**Problem**: Charts show blank or errors

**Solution**: Ensure Chart.js is installed:
```bash
npm install chart.js react-chartjs-2
```

### API Connection Issues

**Problem**: Components show "Using mock data" in console

**Solution**: 
1. Check backend server is running
2. Verify API_BASE_URL in `apiAnalytics.js`
3. Check CORS settings on backend

### CSV Export Not Working

**Problem**: CSV download doesn't trigger

**Solution**: 
1. Check browser pop-up blocker
2. Ensure data is loaded before clicking export
3. Verify `csvExport.js` is imported correctly

## 📝 Future Enhancements

Potential improvements for the Analytics Engine:

1. **Real-time Updates**: WebSocket integration for live data
2. **Custom Date Ranges**: Calendar picker for precise date selection
3. **Advanced Filters**: Filter by category, supplier, location
4. **Comparative Analysis**: Compare multiple SKUs side-by-side
5. **Alerts Configuration**: Set custom alert thresholds
6. **Drill-down Views**: Click chart elements for detailed views
7. **Dashboard Customization**: Drag-and-drop component layout
8. **Historical Analysis**: Compare current vs historical periods
9. **Predictive Alerts**: Proactive notifications based on forecasts
10. **Multi-language Support**: Internationalization for insights

## � Dependencies

```json
{
  "react": "^18.3.1",
  "recharts": "^2.15.4",
  "tailwindcss": "^3.4.4",
  "typescript": "^5.2.2"
}
```

All dependencies are already included in your project!

## 📄 License

Part of the AIMS Dashboard project.

## 🤝 Contributing

When adding new analytics components:

1. Follow the existing component structure
2. Include API endpoint documentation in component header
3. Implement loading, error, and empty states
4. Add CSV export functionality
5. Support mock data fallback
6. Use Tailwind CSS for styling
7. Add proper TypeScript types (if using TypeScript)

## 📞 Support

For issues or questions about the Analytics Engine, please refer to the main AIMS documentation or create an issue in the project repository.

---

**Built with ❤️ for AIMS Dashboard**
