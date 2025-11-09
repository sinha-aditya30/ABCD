interface KPICardProps {
  label: string
  value: number | string
}

export default function KPICard({ label, value }: KPICardProps) {
  return (
    <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
      <p className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-1">{label}</p>
      <p className="text-3xl font-bold text-blue-600 dark:text-blue-300">{value}</p>
    </div>
  )
}
