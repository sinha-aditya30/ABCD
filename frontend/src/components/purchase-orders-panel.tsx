import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"

interface PurchaseOrder {
  id: string
  sku: string
  quantity: number
  supplier: string
  status: string
  reason?: string
  createdAt: string
  updatedAt: string
}

export default function PurchaseOrdersPanel() {
  const [orders, setOrders] = useState<PurchaseOrder[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  const fetchOrders = async () => {
    try {
      const response = await fetch("/api/orders")
      if (response.ok) {
        const data = await response.json()
        setOrders(data.orders || [])
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
    const interval = setInterval(fetchOrders, 5000) // Poll every 5 seconds
    return () => clearInterval(interval)
  }, [])

  const handleApprove = async (orderId: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/approve`, {
        method: "PUT",
      })
      if (response.ok) {
        toast({
          title: "Order Approved",
          description: "Purchase order has been approved.",
        })
        fetchOrders()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to approve order.",
        variant: "destructive",
      })
    }
  }

  const handleReject = async (orderId: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/reject`, {
        method: "PUT",
      })
      if (response.ok) {
        toast({
          title: "Order Rejected",
          description: "Purchase order has been rejected.",
        })
        fetchOrders()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reject order.",
        variant: "destructive",
      })
    }
  }

  const handleDeliver = async (orderId: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/deliver`, {
        method: "PUT",
      })
      if (response.ok) {
        toast({
          title: "Order Delivered",
          description: "Inventory has been updated with delivered items.",
        })
        fetchOrders()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to mark order as delivered.",
        variant: "destructive",
      })
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "outline",
      approved: "default",
      rejected: "destructive",
      delivered: "secondary",
    }
    return (
      <Badge variant={variants[status] || "outline"}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Purchase Orders</h2>
        <p className="text-slate-600">Loading orders...</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200">
        <h2 className="text-xl font-bold text-slate-900">Purchase Orders</h2>
        <p className="text-sm text-slate-600 mt-1">Manage and track purchase orders</p>
      </div>

      {orders.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-slate-500">No purchase orders found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  PO ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  SKU
                </th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Supplier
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
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="text-xs font-mono text-slate-600">
                      {order.id.substring(0, 8)}...
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-semibold text-slate-900">{order.sku}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-sm font-semibold text-slate-900">{order.quantity}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-700">{order.supplier}</span>
                  </td>
                  <td className="px-6 py-4 text-center">{getStatusBadge(order.status)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-2">
                      {order.status === "pending" && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleApprove(order.id)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleReject(order.id)}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                      {order.status === "approved" && (
                        <Button
                          size="sm"
                          onClick={() => handleDeliver(order.id)}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          Mark Delivered
                        </Button>
                      )}
                      {(order.status === "delivered" || order.status === "rejected") && (
                        <span className="text-xs text-slate-500">No actions available</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="px-6 py-3 bg-slate-50 border-t border-slate-200">
        <p className="text-xs text-slate-500">
          Total Orders: <span className="font-semibold text-slate-700">{orders.length}</span>
        </p>
      </div>
    </div>
  )
}
