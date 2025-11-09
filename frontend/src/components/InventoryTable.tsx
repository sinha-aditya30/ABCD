import { useEffect, useState } from 'react'

interface InventoryItem {
  sku: string
  name: string
  quantity: number
  threshold: number
}

type StockStatus = 'in-stock' | 'low-stock' | 'out-of-stock'

export default function InventoryTable() {
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<string>('')
  const [error, setError] = useState<string>('')

  // Fetch inventory data from backend
  const fetchInventory = async () => {
    try {
      const response = await fetch('/api/inventory')
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      
      // API returns { ok: true, items: [...] }
      setInventory(data.items || [])
      setLastUpdated(new Date().toLocaleString())
      setError('')
    } catch (err) {
      console.error('Failed to fetch inventory:', err)
      setError('Failed to load inventory data')
    } finally {
      setLoading(false)
    }
  }

  // Fetch on mount and set up polling every 5 seconds
  useEffect(() => {
    fetchInventory()
    const interval = setInterval(fetchInventory, 5000)
    return () => clearInterval(interval)
  }, [])

  // Determine stock status based on quantity and threshold
  const getStockStatus = (quantity: number, threshold: number): StockStatus => {
    if (quantity === 0) return 'out-of-stock'
    if (quantity <= threshold) return 'low-stock'
    return 'in-stock'
  }

  // Get status badge styling
  const getStatusBadge = (status: StockStatus) => {
    const baseClasses = 'px-3 py-1 rounded-full text-xs font-semibold inline-block'
    
    switch (status) {
      case 'in-stock':
        return `${baseClasses} bg-green-100 text-green-800`
      case 'low-stock':
        return `${baseClasses} bg-orange-100 text-orange-800`
      case 'out-of-stock':
        return `${baseClasses} bg-red-100 text-red-800`
    }
  }

  // Format status text
  const getStatusText = (status: StockStatus): string => {
    switch (status) {
      case 'in-stock':
        return 'In Stock'
      case 'low-stock':
        return 'Low Stock'
      case 'out-of-stock':
        return 'Out of Stock'
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="w-full">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Loading inventory...</span>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="w-full">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800 font-semibold">⚠️ {error}</p>
          <button
            onClick={fetchInventory}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Table Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Inventory Table</h2>
          <button
            onClick={fetchInventory}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold"
            title="Refresh now"
          >
            🔄 Refresh
          </button>
        </div>

        {/* Empty state */}
        {inventory.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-gray-500 text-lg">No inventory items found.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      SKU
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Item Name
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Threshold
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {inventory.map((item) => {
                    const status = getStockStatus(item.quantity, item.threshold)
                    return (
                      <tr key={item.sku} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-mono font-semibold text-gray-900">
                            {item.sku}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-900">{item.name}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-sm font-semibold text-gray-900">
                            {item.quantity}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className="text-sm text-gray-600">{item.threshold}</span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={getStatusBadge(status)}>
                            {getStatusText(status)}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-gray-200">
              {inventory.map((item) => {
                const status = getStockStatus(item.quantity, item.threshold)
                return (
                  <div key={item.sku} className="px-6 py-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-sm font-mono font-semibold text-gray-900">
                          {item.sku}
                        </p>
                        <p className="text-sm text-gray-900 mt-1">{item.name}</p>
                      </div>
                      <span className={getStatusBadge(status)}>
                        {getStatusText(status)}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-sm">
                      <div>
                        <span className="text-gray-500">Qty: </span>
                        <span className="font-semibold text-gray-900">
                          {item.quantity}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Threshold: </span>
                        <span className="text-gray-900">{item.threshold}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* Last Updated Timestamp */}
        {lastUpdated && (
          <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Last updated: <span className="font-semibold text-gray-700">{lastUpdated}</span>
              <span className="ml-2 text-gray-400">(Auto-refreshes every 5 seconds)</span>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
