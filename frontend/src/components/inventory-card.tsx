interface InventoryItem {
  id: number
  name: string
  sku: string
  qty: number
  min: number
  lastUpdated: string
}

interface InventoryCardProps {
  item: InventoryItem
}

export default function InventoryCard({ item }: InventoryCardProps) {
  const isLowStock = item.qty < item.min
  const stockPercentage = Math.min((item.qty / item.min) * 100, 100)

  return (
    <div
      className={`border rounded-lg p-6 transition-all ${
        isLowStock ? "border-red-200 bg-red-50" : "border-slate-200 bg-white hover:shadow-md"
      }`}
    >
      <div className="mb-4">
        <h3 className="text-lg font-bold text-slate-900">{item.name}</h3>
        <p className="text-sm text-slate-600">SKU: {item.sku}</p>
      </div>

      {/* Quantity Display */}
      <div className="mb-4">
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-sm font-semibold text-slate-700">Quantity</span>
          <span className={`text-2xl font-bold ${isLowStock ? "text-red-600" : "text-slate-900"}`}>{item.qty}</span>
        </div>
        <p className="text-xs text-slate-500">Minimum: {item.min}</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${isLowStock ? "bg-red-500" : "bg-blue-500"}`}
            style={{ width: `${stockPercentage}%` }}
          />
        </div>
      </div>

      {/* Status Badge */}
      <div className="flex items-center justify-between">
        <span
          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
            isLowStock ? "bg-red-200 text-red-700" : "bg-green-200 text-green-700"
          }`}
        >
          {isLowStock ? "Low Stock" : "In Stock"}
        </span>
        <span className="text-xs text-slate-500">{new Date(item.lastUpdated).toLocaleTimeString()}</span>
      </div>
    </div>
  )
}
