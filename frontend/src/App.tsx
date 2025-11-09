import { Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import DashboardPage from './pages/DashboardPage'
import AdvancedDemoPage from './pages/AdvancedDemoPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/advanced-demo" element={<AdvancedDemoPage />} />
    </Routes>
  )
}

export default App
