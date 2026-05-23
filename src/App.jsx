// ====================================================
// App.jsx — Root component. Manages navigation between
// Onboarding, MealAnalyzer, and MealHistory screens.
// No heavy logic here — just state and routing.
// ====================================================

import { useState, useEffect } from 'react'
import Onboarding from './features/Onboarding'
import MealAnalyzer from './features/MealAnalyzer'
import MealHistory from './features/MealHistory'
import './styles/global.css'

export default function App() {

  /* ── App State ───────────────────────────────── */
  const [onboardingDone, setOnboardingDone] = useState(() =>
    !!localStorage.getItem('plate_user_name')
  )
  const [userName, setUserName]   = useState(() =>
    localStorage.getItem('plate_user_name') || ''
  )
  const [activeTab, setActiveTab] = useState('analyze')
  const [refreshHistory, setRefreshHistory] = useState(0)

  /* ── Handle new meal saved ───────────────────── */
  // Increments trigger so MealHistory re-fetches localStorage
  const handleMealSaved = () => setRefreshHistory(prev => prev + 1)

  /* ── Onboarding Gate ─────────────────────────── */
  if (!onboardingDone) return (
    <Onboarding onComplete={(name) => {
      setUserName(name)
      setOnboardingDone(true)
    }} />
  )

  /* ── Main App ────────────────────────────────── */
  return (
    <div className="app-container">

      {/* Header */}
      <header className="app-header">
        <div className="header-brand">
          <span className="header-icon">◈</span>
          <h1 className="header-title">plate</h1>
        </div>
        <p className="header-greeting">Welcome back, {userName}</p>
        <p className="header-tagline">Health is wealth. What you eat becomes what you are.</p>
      </header>

      {/* Tab Navigation */}
      <nav className="tab-nav">
        <button
          className={`tab-btn ${activeTab === 'analyze' ? 'active' : ''}`}
          onClick={() => setActiveTab('analyze')}
        >
          Analyze Meal
        </button>
        <button
          className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          My History
        </button>
      </nav>

      {/* Screen */}
      <main className="app-main">
        {activeTab === 'analyze'
          ? <MealAnalyzer userName={userName} onMealSaved={handleMealSaved} />
          : <MealHistory refreshTrigger={refreshHistory} />
        }
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>◈ plate — See what others miss</p>
      </footer>

    </div>
  )
}