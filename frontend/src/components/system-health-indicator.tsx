import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react"

interface SystemStatus {
  ok: boolean
  status: string
  services: {
    visionCore: boolean
    analyticsEngine: boolean
    backend: boolean
  }
  stats: {
    pendingAlerts: number
    criticalAlerts: number
  }
}

export default function SystemHealthIndicator() {
  const [health, setHealth] = useState<SystemStatus | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchHealth = async () => {
    try {
      const response = await fetch("/api/health")
      if (response.ok) {
        const data = await response.json()
        setHealth(data)
      }
    } catch (error) {
      console.error("Failed to fetch health:", error)
      setHealth(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHealth()
    const interval = setInterval(fetchHealth, 3000) // Poll every 3 seconds
    return () => clearInterval(interval)
  }, [])

  const getServiceIcon = (status: boolean) => {
    return status ? (
      <CheckCircle2 className="h-4 w-4 text-green-600" />
    ) : (
      <XCircle className="h-4 w-4 text-red-600" />
    )
  }

  const getServiceBadge = (status: boolean) => {
    return status ? (
      <Badge className="bg-green-100 text-green-800 border-green-300" variant="outline">
        Active
      </Badge>
    ) : (
      <Badge className="bg-red-100 text-red-800 border-red-300" variant="outline">
        Offline
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4">System Health</h3>
        <p className="text-sm text-slate-600">Checking system status...</p>
      </div>
    )
  }

  if (!health) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold text-slate-900 mb-4">System Health</h3>
        <div className="flex items-center gap-2 text-red-600">
          <XCircle className="h-5 w-5" />
          <p className="text-sm font-semibold">Unable to connect to backend</p>
        </div>
      </div>
    )
  }

  const allServicesUp =
    health.services.visionCore && health.services.analyticsEngine && health.services.backend

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-slate-900">System Health</h3>
        {allServicesUp ? (
          <Badge className="bg-green-100 text-green-800 border-green-300" variant="outline">
            All Systems Operational
          </Badge>
        ) : (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300" variant="outline">
            Degraded Performance
          </Badge>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
          <div className="flex items-center gap-3">
            {getServiceIcon(health.services.visionCore)}
            <span className="text-sm font-medium text-slate-900">Vision Core</span>
          </div>
          {getServiceBadge(health.services.visionCore)}
        </div>

        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
          <div className="flex items-center gap-3">
            {getServiceIcon(health.services.analyticsEngine)}
            <span className="text-sm font-medium text-slate-900">Analytics Engine</span>
          </div>
          {getServiceBadge(health.services.analyticsEngine)}
        </div>

        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
          <div className="flex items-center gap-3">
            {getServiceIcon(health.services.backend)}
            <span className="text-sm font-medium text-slate-900">Backend API</span>
          </div>
          {getServiceBadge(health.services.backend)}
        </div>
      </div>

      {(health.stats.pendingAlerts > 0 || health.stats.criticalAlerts > 0) && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-yellow-900">Attention Required</p>
              <p className="text-xs text-yellow-700 mt-1">
                {health.stats.criticalAlerts > 0 && (
                  <span className="font-semibold">
                    {health.stats.criticalAlerts} critical alert{health.stats.criticalAlerts !== 1 ? "s" : ""}
                  </span>
                )}
                {health.stats.criticalAlerts > 0 && health.stats.pendingAlerts > 0 && " • "}
                {health.stats.pendingAlerts > 0 && (
                  <span>
                    {health.stats.pendingAlerts} pending alert{health.stats.pendingAlerts !== 1 ? "s" : ""}
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
