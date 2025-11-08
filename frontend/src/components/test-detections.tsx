import { useState } from "react"

interface TestDetectionsProps {
  onDetectionSent?: () => void
}

export default function TestDetections({ onDetectionSent }: TestDetectionsProps) {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const sendTestDetections = async () => {
    setLoading(true)
    setMessage("")

    const testPayload = [
      { sku: "BW100", detectedQty: 12, confidence: 0.93 },
      { sku: "EN201", detectedQty: 3, confidence: 0.88 },
    ]

    try {
      const response = await fetch("/api/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testPayload),
      })

      if (response.ok) {
        setMessage("Test detections sent successfully!")
        onDetectionSent?.()
        setTimeout(() => setMessage(""), 3000)
      } else {
        setMessage("Failed to send detections. Make sure the backend is running on localhost:5000")
      }
    } catch (error) {
      setMessage("Error connecting to backend. Ensure the backend server is running.")
      console.error("Detection error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-slate-100 border border-slate-300 rounded-lg p-6">
      <h3 className="text-lg font-bold text-slate-900 mb-3">Send Test Detections</h3>
      <p className="text-sm text-slate-600 mb-4">Simulate AI detection payloads to test the inventory update system.</p>

      <button
        onClick={sendTestDetections}
        disabled={loading}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Sending..." : "Send Test Detections"}
      </button>

      {message && (
        <p
          className={`mt-4 p-3 rounded text-sm font-semibold ${
            message.includes("successfully") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
          }`}
        >
          {message}
        </p>
      )}

      {/* Sample Payload Display */}
      <div className="mt-6 p-4 bg-white border border-slate-200 rounded text-xs font-mono">
        <p className="text-slate-600 mb-2">Sample Payload:</p>
        <pre className="text-slate-900 overflow-auto">
          {`[
  {
    "sku": "BW100",
    "detectedQty": 12,
    "confidence": 0.93
  },
  {
    "sku": "EN201",
    "detectedQty": 3,
    "confidence": 0.88
  }
]`}
        </pre>
      </div>
    </div>
  )
}
