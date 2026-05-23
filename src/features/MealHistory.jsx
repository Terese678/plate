// ====================================================
// MealHistory.jsx — Displays past analyzed meals.
// Reads from localStorage, shows score + timestamp.
// Pattern analysis triggers after 3+ meals logged.
// ====================================================

import { useState, useEffect } from 'react'
import { analyzeMeal, PROMPTS } from '../api/plate'
import '../styles/history.css'

export default function MealHistory({ refreshTrigger }) {

  const [meals, setMeals]       = useState([])
  const [pattern, setPattern]   = useState(null)
  const [loading, setLoading]   = useState(false)

  /* ── Load history from localStorage ─────────── */
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('plate_meal_history') || '[]')
    setMeals(saved)
  }, [refreshTrigger])

  /* ── Score Color ─────────────────────────────── */
  const getScoreColor = (s) =>
    s >= 75 ? '#4caf7d' : s >= 50 ? '#c9a84c' : '#c0392b'

  /* ── Format timestamp cleanly ────────────────── */
  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    })

  /* ── Pattern Analysis ────────────────────────── */
  // Only runs when user has 3+ meals logged
  const analyzePattern = async () => {
    if (meals.length < 3) return
    setLoading(true)

    // Build a summary of recent meals for Gemma 4
    const summary = meals.slice(0, 10).map((m, i) =>
      `Meal ${i + 1} (score ${m.score || 'N/A'}): ${m.result?.slice(0, 200)}`
    ).join('\n\n')

    try {
      const response = await analyzeMeal(null, PROMPTS.pattern, [
        { role: 'user', content: `Here are my recent meals:\n\n${summary}` }
      ])
      setPattern(response)
    } catch (err) {
      console.error('Pattern error:', err)
    }
    setLoading(false)
  }

  /* ── Delete a meal ───────────────────────────── */
  const deleteMeal = (id) => {
    const updated = meals.filter(m => m.id !== id)
    setMeals(updated)
    localStorage.setItem('plate_meal_history', JSON.stringify(updated))
  }

  /* ── Empty State ─────────────────────────────── */
  if (meals.length === 0) return (
    <div className="history-empty">
      <span className="empty-icon">◈</span>
      <p>No meals analyzed yet.</p>
      <p className="empty-sub">Start by photographing your first meal.</p>
    </div>
  )

  /* ── Render ──────────────────────────────────── */
  return (
    <div className="history-container">

      {/* Pattern Analysis Button */}
      {meals.length >= 3 && (
        <div className="pattern-section">
          <button className="pattern-button" onClick={analyzePattern} disabled={loading}>
            {loading ? 'Analyzing your patterns...' : '◈ Reveal My Food Pattern'}
          </button>
          {pattern && <p className="pattern-result">{pattern}</p>}
        </div>
      )}

      {/* Meal Cards */}
      <div className="meals-grid">
        {meals.map(meal => (
          <div key={meal.id} className="meal-card">

            {/* Meal Image */}
            {meal.preview && (
              <img src={meal.preview} alt="Meal" className="card-image" />
            )}

            {/* Score Badge */}
            {meal.score && (
              <div className="card-score" style={{ color: getScoreColor(meal.score) }}>
                {meal.score}/100
              </div>
            )}

            {/* Timestamp */}
            <p className="card-date">{formatDate(meal.timestamp)}</p>

            {/* Result Snippet */}
            <p className="card-snippet">
              {meal.result?.slice(0, 120)}...
            </p>

            {/* Delete */}
            <button className="delete-button" onClick={() => deleteMeal(meal.id)}>
              Remove
            </button>

          </div>
        ))}
      </div>

    </div>
  )
}