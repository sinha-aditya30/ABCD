import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import InventoryCard from "../components/inventory-card"
import KPICard from "../components/kpi-card"
import TestDetections from "../components/test-detections"

interface InventoryItem {
  id: number
  name: string
  sku: string
  qty: number
  min: number
  lastUpdated: string
}

export default function DashboardPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<string>("")

  // Fetch inventory data
  const fetchInventory = async () => {
    try {
      const response = await fetch("/api/inventory")
      if (response.ok) {
        const data = await response.json()
        // API returns { ok: true, items: [...] }
        setInventory(data.items || [])
        setLastUpdate(new Date().toLocaleTimeString())
      }
    } catch (error) {
      console.error("Failed to fetch inventory:", error)
    } finally {
      setLoading(false)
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
  const totalUnits = inventory.reduce((sum, item) => sum + item.qty, 0)
  const lowStockCount = inventory.filter((item) => item.qty < item.min).length
  const suggestedReorderCount = lowStockCount // Items below minimum threshold

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-blue-600">
            AIMS
          </Link>
          <Link to="/" className="text-slate-600 hover:text-slate-900 transition-colors">
            Back to Home
          </Link>
        </div>
      </nav>

      {/* Header */}
      <section className="border-b border-slate-200 bg-white px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Inventory Dashboard</h1>
          <p className="text-slate-600 mb-6">
            Last updated: <span className="font-semibold text-slate-900">{lastUpdate || "Loading..."}</span>
          </p>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <KPICard label="Total SKUs" value={totalSKUs} />
            <KPICard label="Total Units" value={totalUnits} />
            <KPICard label="Low Stock Items" value={lowStockCount} />
            <KPICard label="Suggested Reorders" value={suggestedReorderCount} />
          </div>
        </div>
      </section>

      {/* Inventory Grid & Testing Section */}
      <section className="px-6 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <TestDetections onDetectionSent={fetchInventory} />
          </div>

          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Inventory Items</h2>
            <button
              onClick={fetchInventory}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm"
            >
              Refresh Now
            </button>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-slate-600">Loading inventory...</p>
            </div>
          ) : inventory.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-600">No inventory items found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {inventory.map((item) => (
                <InventoryCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
