# Analytics Engine Quick Setup

## 🚀 Installation Steps

### 1. Install Dependencies

**Good News!** All required dependencies are already installed in your project:
- ✓ React (18.3.1)
- ✓ Recharts (2.15.4) - for charts
- ✓ Tailwind CSS (3.4.4) - for styling
- ✓ TypeScript (5.2.2) - for type safety

**No additional installations needed!**

### 2. Verify File Structure

Ensure all these files exist:

```
frontend/src/
├── components/
│   ├── AnalyticsDashboard.jsx          ✓
│   ├── DemandForecastChart.jsx         ✓
│   ├── ThresholdAdjustmentTable.jsx    ✓
│   ├── RestockRecommendationCard.jsx   ✓
│   ├── SalesTrendsChart.jsx            ✓
│   ├── AIInsightsBox.jsx               ✓
│   └── CategoryForecastChart.jsx       ✓
├── lib/
│   └── apiAnalytics.js                 ✓
└── utils/
    └── csvExport.js                    ✓
```

### 3. Configure API Endpoint

Edit `src/lib/apiAnalytics.js`:

```javascript
const API_BASE_URL = 'http://localhost:5000'; // Change to your backend URL
```

### 4. Basic Integration

Add to your main dashboard:

```jsx
import AnalyticsDashboard from './components/AnalyticsDashboard';

function App() {
  return (
    <AnalyticsDashboard 
      availableSkus={['INT-001', 'INT-002', 'INT-003']}
    />
  );
}
```

### 5. Test with Mock Data

No backend needed! Components use mock data automatically if backend is unavailable.

```bash
npm run dev
# Navigate to your analytics page
```

### 6. Connect to Real Backend

Implement these endpoints in your backend:

- `GET /api/analytics/forecast?sku=SKU&range=30`
- `GET /api/analytics/thresholds`
- `POST /api/thresholds/update`
- `GET /api/analytics/restock`
- `POST /api/po/create`
- `GET /api/analytics/sales_trends?range=30`
- `GET /api/analytics/insights`
- `GET /api/analytics/category_forecast`

See `ANALYTICS_README.md` for detailed endpoint specifications.

## ✅ Verification Checklist

- [x] Dependencies installed (Recharts already in package.json)
- [ ] All component files present
- [ ] API_BASE_URL configured
- [ ] Dashboard renders without errors
- [ ] Charts display correctly
- [ ] CSV export works
- [ ] Mock data loads properly
- [ ] Backend endpoints implemented (if using real data)

## 🎯 Quick Test

1. Start frontend: `npm run dev`
2. Navigate to analytics page
3. You should see:
   - ✓ Demand Forecast Chart with data
   - ✓ Threshold Adjustment Table with recommendations
   - ✓ Restock Recommendation Cards
   - ✓ Sales Trends Chart
   - ✓ AI Insights Box
   - ✓ Category Forecast Chart

## 🐛 Troubleshooting

### Charts Not Showing
Recharts is already installed. If charts don't render, check:
- Console for errors
- Ensure data is being fetched properly
- Verify components are imported correctly

### API Errors
Check console for "Using mock data" messages. This is normal if backend is not running.

### Styling Issues
Ensure Tailwind CSS is configured in your project.

## 📚 Documentation

- **Full Documentation**: `ANALYTICS_README.md`
- **Integration Examples**: `src/ANALYTICS_INTEGRATION_EXAMPLES.jsx`
- **API Client**: `src/lib/apiAnalytics.js`

## 🎉 You're Done!

Your Analytics Engine is ready to use. Components work with mock data out-of-the-box, so you can start reviewing and testing immediately!

---

**Next Steps:**
1. Review each component individually
2. Customize styling if needed
3. Implement backend endpoints
4. Configure callbacks for PO creation and threshold updates
5. Add to your navigation menu
