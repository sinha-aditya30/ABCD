import { Link } from 'react-router-dom'

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold text-blue-600">AIMS</div>
          <Link
            to="/dashboard"
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Open Dashboard
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
          AIMS — Autonomous Inventory Management System
        </h1>
        <p className="text-lg md:text-xl text-slate-600 mb-12 leading-relaxed">
          AIMS (Autonomous Inventory Management System) is an AI-powered platform that transforms standard shelves into
          a self-managing inventory ecosystem.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="mailto:demo@aims-system.com"
            className="px-8 py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-semibold"
          >
            Get a Demo
          </a>
          <Link
            to="/dashboard"
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
          >
            Open Dashboard
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-12 text-center">Key Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-8 border border-slate-200 rounded-lg hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-xl text-blue-600">🔍</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">AI Detection</h3>
              <p className="text-slate-600">
                Computer vision-powered detection automatically tracks inventory levels in real-time.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-8 border border-slate-200 rounded-lg hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-xl text-blue-600">📊</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Live Dashboard</h3>
              <p className="text-slate-600">Monitor inventory metrics and KPIs with real-time updates and alerts.</p>
            </div>

            {/* Feature 3 */}
            <div className="p-8 border border-slate-200 rounded-lg hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <span className="text-xl text-blue-600">⚙️</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Smart Automation</h3>
              <p className="text-slate-600">
                Automated reorder suggestions and low-stock alerts keep your shelves optimized.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-600 py-16">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Transform Your Inventory?</h2>
          <p className="text-blue-100 mb-8">
            Start with a free demo or access the live dashboard to see AIMS in action.
          </p>
          <Link
            to="/dashboard"
            className="inline-block px-8 py-3 bg-white text-blue-600 rounded-lg hover:bg-slate-100 transition-colors font-semibold"
          >
            Access Dashboard Now
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <p>&copy; 2025 AIMS - Autonomous Inventory Management System. All rights reserved.</p>
        </div>
      </footer>
    </main>
  )
}
