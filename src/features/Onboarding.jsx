// ------ Onboarding.jsx ------------------------------------
// First screen the user sees. Collects their name and sets
// the champagne/premium tone for the entire experience.
// Calls onComplete(name) when the user is ready to begin.
// ----------------------------------------------------------

import { useState, useEffect } from 'react'
import { analyzeMeal, PROMPTS } from '../api/plate'
import '../styles/onboarding.css'

export default function Onboarding({ onComplete }) {
  const [name, setName] = useState('')
  const [welcome, setWelcome] = useState('')
  const [loading, setLoading] = useState(true)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    async function fetchWelcome() {
      try {
        const msg = await analyzeMeal(null, PROMPTS.welcome)
        setWelcome(msg)
      } catch {
        setWelcome('Welcome. plate sees what others miss — starting with what you eat.')
      }
      setLoading(false)
    }
    fetchWelcome()
  }, [])

  const handleStart = () => {
    if (!name.trim()) return
    localStorage.setItem('plate_user_name', name.trim())
    onComplete(name.trim())
  }

  return (
    <div className="onboarding-container">
      <div className="onboarding-glow" />

      <div className="onboarding-content">
        <div className="plate-logo">
          <span className="logo-icon">◈</span>
          <h1 className="logo-text">plate</h1>
        </div>

        <p className="logo-tagline">Health is wealth. What you eat becomes what you are.</p>

        <div className="welcome-message">
          {loading ? (
            <p className="welcome-loading">Preparing your experience...</p>
          ) : (
            <p className="welcome-text">{welcome}</p>
          )}
        </div>

        <div className="onboarding-form">
          <input
            className="name-input"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleStart()}
          />
          <button
            className="start-button"
            onClick={handleStart}
            disabled={!name.trim() || loading}
          >
            Begin Your Journey
          </button>
        </div>

        <p className="onboarding-footer">
          Your meals. Your patterns. Your power.
        </p>
      </div>
    </div>
  )
}