import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { AlertCircle, AlertTriangle, Info } from "lucide-react"

interface Alert {
  id: string
  type: string
  severity: string
  message: string
  sku?: string
  status: string
  createdAt: string
  acknowledgedAt?: string
  acknowledgedBy?: string
}

export default function AlertsPanel() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  const fetchAlerts = async () => {
    try {
      const response = await fetch("/api/alerts?limit=20")
      if (response.ok) {
        const data = await response.json()
        setAlerts(data.alerts || [])
      }
    } catch (error) {
      console.error("Failed to fetch alerts:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAlerts()
    const interval = setInterval(fetchAlerts, 5000) // Poll every 5 seconds
    return () => clearInterval(interval)
  }, [])

  const handleAcknowledge = async (alertId: string) => {
    try {
      const response = await fetch(`/api/alerts/${alertId}/acknowledge`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ acknowledgedBy: "user" }),
      })
      if (response.ok) {
        toast({
          title: "Alert Acknowledged",
          description: "The alert has been acknowledged.",
        })
        fetchAlerts()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to acknowledge alert.",
        variant: "destructive",
      })
    }
  }

  const handleResolve = async (alertId: string) => {
    try {
      const response = await fetch(`/api/alerts/${alertId}/resolve`, {
        method: "PUT",
      })
      if (response.ok) {
        toast({
          title: "Alert Resolved",
          description: "The alert has been marked as resolved.",
        })
        fetchAlerts()
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to resolve alert.",
        variant: "destructive",
      })
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical":
        return <AlertCircle className="h-5 w-5 text-red-600" />
      case "high":
        return <AlertTriangle className="h-5 w-5 text-orange-600" />
      case "medium":
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />
      default:
        return <Info className="h-5 w-5 text-blue-600" />
    }
  }

  const getSeverityBadge = (severity: string) => {
    const colors: Record<string, string> = {
      critical: "bg-red-100 text-red-800 border-red-300",
      high: "bg-orange-100 text-orange-800 border-orange-300",
      medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
      low: "bg-blue-100 text-blue-800 border-blue-300",
    }
    return (
      <Badge className={colors[severity] || colors.low} variant="outline">
        {severity.toUpperCase()}
      </Badge>
    )
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      pending: "destructive",
      acknowledged: "outline",
      resolved: "secondary",
    }
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4">Alerts & Anomalies</h2>
        <p className="text-slate-600">Loading alerts...</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200">
        <h2 className="text-xl font-bold text-slate-900">Alerts & Anomalies</h2>
        <p className="text-sm text-slate-600 mt-1">
          Vision Core alerts and system notifications
        </p>
      </div>

      {alerts.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-slate-500">No alerts at this time. All systems normal! ✅</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-200">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`px-6 py-4 hover:bg-slate-50 transition-colors ${
                alert.severity === "critical" ? "bg-red-50" : ""
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="mt-1">{getSeverityIcon(alert.severity)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    {getSeverityBadge(alert.severity)}
                    {getStatusBadge(alert.status)}
                    <span className="text-xs text-slate-500">
                      {new Date(alert.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 mb-1">{alert.message}</p>
                  {alert.sku && (
                    <p className="text-xs text-slate-600">
                      Related SKU: <span className="font-mono font-semibold">{alert.sku}</span>
                    </p>
                  )}
                  {alert.acknowledgedBy && (
                    <p className="text-xs text-slate-500 mt-1">
                      Acknowledged by {alert.acknowledgedBy} at{" "}
                      {alert.acknowledgedAt && new Date(alert.acknowledgedAt).toLocaleString()}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {alert.status === "pending" && (
                    <>
                      <Button size="sm" variant="outline" onClick={() => handleAcknowledge(alert.id)}>
                        Acknowledge
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleResolve(alert.id)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Investigate
                      </Button>
                    </>
                  )}
                  {alert.status === "acknowledged" && (
                    <Button size="sm" onClick={() => handleResolve(alert.id)}>
                      Resolve
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="px-6 py-3 bg-slate-50 border-t border-slate-200">
        <p className="text-xs text-slate-500">
          Showing last <span className="font-semibold text-slate-700">{alerts.length}</span> alerts
        </p>
      </div>
    </div>
  )
}
