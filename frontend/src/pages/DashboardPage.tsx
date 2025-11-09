import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import KPICard from "../components/kpi-card"
import TestDetections from "../components/test-detections"
import EnhancedInventoryTable from "../components/enhanced-inventory-table"
import PurchaseOrdersPanel from "../components/purchase-orders-panel"
import AlertsPanel from "../components/alerts-panel"
import SystemHealthIndicator from "../components/system-health-indicator"
import ThemeToggle from "../components/theme-toggle"
import AIObjectDetection from "../components/AIObjectDetection"
import RealTimeInventoryTracker from "../components/RealTimeInventoryTracker"
import PredictiveRestocking from "../components/PredictiveRestocking"
import DataAnalyticsInsights from "../components/DataAnalyticsInsights"
import CloudStorageRemoteAccess from "../components/CloudStorageRemoteAccess"
import SecurityAccessControl from "../components/SecurityAccessControl"
import { Toaster } from "@/components/ui/toaster"

interface InventoryItem {
  sku: string
  name: string
  quantity: number
  reorderThreshold: number
  reorderQuantity: number
  lastUpdated: string
}

export default function DashboardPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [lastUpdate, setLastUpdate] = useState<string>("")

  // Fetch inventory data
  const fetchInventory = async () => {
    try {
      const response = await fetch("/api/inventory")
      if (response.ok) {
        const data = await response.json()
        setInventory(data.items || [])
        setLastUpdate(new Date().toLocaleTimeString())
      }
    } catch (error) {
      console.error("Failed to fetch inventory:", error)
    }
  }

  // Fetch on mount and set up polling
  useEffect(() => {
    fetchInventory()
    const interval = setInterval(fetchInventory, 10000) // Poll every 10 seconds
    return () => clearInterval(interval)
  }, [])

  // Calculate KPIs
  const totalSKUs = inventory.length
  const totalUnits = inventory.reduce((sum, item) => sum + item.quantity, 0)
  const lowStockCount = inventory.filter((item) => item.quantity <= item.reorderThreshold).length
  const outOfStockCount = inventory.filter((item) => item.quantity === 0).length

  // Calculate total stock value (simplified - assuming $5 average per unit)
  const totalStockValue = totalUnits * 5

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Navigation */}
      <nav className="border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            AIMS
          </Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link
              to="/"
              className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </nav>

      {/* Header */}
      <section className="border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Inventory Dashboard
          </h1>
          <p className="text-slate-600 dark:text-slate-300 mb-6">
            Last updated:{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {lastUpdate || "Loading..."}
            </span>
          </p>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <KPICard label="Total SKUs" value={totalSKUs} />
            <KPICard label="Total Units" value={totalUnits} />
            <KPICard label="Stock Value" value={`$${totalStockValue.toLocaleString()}`} />
            <KPICard label="Low Stock" value={lowStockCount} />
            <KPICard label="Out of Stock" value={outOfStockCount} />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="px-6 py-8">
        <div className="mx-auto max-w-7xl space-y-8">
          {/* AI Object Detection Section */}
          <AIObjectDetection 
            onInventoryUpdate={fetchInventory}
            onDetectionComplete={() => {
              // Optionally show a toast or perform other actions
              console.log('Detection completed');
            }}
          />

          {/* Real-Time Inventory Tracking */}
          <RealTimeInventoryTracker />

          {/* Data Analytics & Insights */}
          <DataAnalyticsInsights />

          {/* Predictive Restocking */}
          <PredictiveRestocking />

          {/* System Health & Test Detections Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <TestDetections onDetectionSent={fetchInventory} />
            </div>
            <SystemHealthIndicator />
          </div>

          {/* Alerts Panel */}
          <AlertsPanel />

          {/* Purchase Orders Panel */}
          <PurchaseOrdersPanel />

          {/* Cloud Storage & Remote Access */}
          <CloudStorageRemoteAccess />

          {/* Security & Access Control */}
          <SecurityAccessControl />

          {/* Enhanced Inventory Table */}
          <EnhancedInventoryTable />
        </div>
      </section>

      {/* Toast notifications */}
      <Toaster />
    </main>
  )
}
