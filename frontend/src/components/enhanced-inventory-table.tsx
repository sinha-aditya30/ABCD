import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Search, Plus, Edit, Trash2 } from "lucide-react"
import InventoryManagementModal from "./inventory-management-modal"
import { useToast } from "@/hooks/use-toast"

interface InventoryItem {
  sku: string
  name: string
  quantity: number
  reorderThreshold: number
  reorderQuantity: number
  lastUpdated: string
}

export default function EnhancedInventoryTable() {
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [filteredInventory, setFilteredInventory] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<"add" | "edit">("add")
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null)
  const { toast } = useToast()

  const fetchInventory = async () => {
    try {
      const response = await fetch("/api/inventory")
      if (response.ok) {
        const data = await response.json()
        setInventory(data.items || [])
      }
    } catch (error) {
      console.error("Failed to fetch inventory:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInventory()
    const interval = setInterval(fetchInventory, 5000)
    return () => clearInterval(interval)
  }, [])

  // Apply filters and search
  useEffect(() => {
    let filtered = inventory

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (item) =>
          item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Apply status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((item) => {
        const status = getItemStatus(item)
        return status === statusFilter
      })
    }

    setFilteredInventory(filtered)
  }, [inventory, searchQuery, statusFilter])

  const getItemStatus = (item: InventoryItem): string => {
    if (item.quantity === 0) return "out-of-stock"
    if (item.quantity <= item.reorderThreshold) return "low-stock"
    return "normal"
  }

  const getStatusBadge = (status: string) => {
    const configs: Record<string, { label: string; className: string }> = {
      normal: { label: "In Stock", className: "bg-green-100 text-green-800 border-green-300" },
      "low-stock": { label: "Low Stock", className: "bg-orange-100 text-orange-800 border-orange-300" },
      "out-of-stock": { label: "Out of Stock", className: "bg-red-100 text-red-800 border-red-300" },
    }
    const config = configs[status] || configs.normal
    return (
      <Badge className={config.className} variant="outline">
        {config.label}
      </Badge>
    )
  }

  const handleAddItem = () => {
    setModalMode("add")
    setSelectedItem(null)
    setModalOpen(true)
  }

  const handleEditItem = (item: InventoryItem) => {
    setModalMode("edit")
    setSelectedItem(item)
    setModalOpen(true)
  }

  const handleDeleteItem = async (sku: string) => {
    if (!confirm(`Are you sure you want to delete item ${sku}?`)) return

    try {
      const response = await fetch(`/api/inventory/${sku}`, {
        method: "DELETE",
      })
      if (response.ok) {
        toast({
          title: "Item Deleted",
          description: `Item ${sku} has been deleted successfully.`,
        })
        fetchInventory()
      } else {
        throw new Error("Failed to delete item")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete item. Please try again.",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Inventory Management</h2>
        <p className="text-slate-600">Loading inventory...</p>
      </div>
    )
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Inventory Management</h2>
              <p className="text-sm text-slate-600 mt-1">
                Manage stock levels and item information
              </p>
            </div>
            <Button onClick={handleAddItem} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>

          {/* Search and Filter */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by SKU or name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Items</SelectItem>
                <SelectItem value="normal">In Stock</SelectItem>
                <SelectItem value="low-stock">Low Stock</SelectItem>
                <SelectItem value="out-of-stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filteredInventory.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-slate-500">
              {searchQuery || statusFilter !== "all"
                ? "No items match your search criteria."
                : "No inventory items found."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    SKU
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Item Name
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Threshold
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredInventory.map((item) => {
                  const status = getItemStatus(item)
                  return (
                    <tr
                      key={item.sku}
                      className={`hover:bg-slate-50 transition-colors ${
                        status === "low-stock" ? "bg-orange-50" : status === "out-of-stock" ? "bg-red-50" : ""
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span className="text-sm font-mono font-semibold text-slate-900">
                          {item.sku}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-slate-900">{item.name}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-sm font-semibold text-slate-900">{item.quantity}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-sm text-slate-600">{item.reorderThreshold}</span>
                      </td>
                      <td className="px-6 py-4 text-center">{getStatusBadge(status)}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditItem(item)}
                            title="Edit item"
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteItem(item.sku)}
                            className="text-red-600 hover:text-red-700 hover:border-red-300"
                            title="Delete item"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200">
          <p className="text-xs text-slate-500">
            Showing <span className="font-semibold text-slate-700">{filteredInventory.length}</span> of{" "}
            <span className="font-semibold text-slate-700">{inventory.length}</span> items
          </p>
        </div>
      </div>

      <InventoryManagementModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        item={selectedItem}
        mode={modalMode}
        onSuccess={fetchInventory}
      />
    </>
  )
}
