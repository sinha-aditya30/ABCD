interface KPICardProps {
  label: string
  value: number
}

export default function KPICard({ label, value }: KPICardProps) {
  return (
    <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-4">
      <p className="text-sm font-semibold text-blue-900 mb-1">{label}</p>
      <p className="text-3xl font-bold text-blue-600">{value}</p>
    </div>
  )
}
