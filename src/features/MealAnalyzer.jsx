// ====================================================
// MealAnalyzer.jsx — Core meal analysis feature.
// Upload photo → Gemma 4 analyzes → saves to history.
// ====================================================

import { useState, useRef } from 'react'
import { analyzeMeal, PROMPTS, speakResult } from '../api/plate'
import '../styles/analyzer.css'

export default function MealAnalyzer({ userName, onMealSaved }) {

  const [image, setImage]     = useState(null)
  const [preview, setPreview] = useState(null)
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)
  const [score, setScore]     = useState(null)
  const fileInputRef          = useRef(null)

  /* ── Image Selection ─────────────────────────── */
  const handleImageSelect = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 4 * 1024 * 1024) {
      setError('Image too large. Please use a photo under 4MB.')
      return
    }
    setError(null)
    setResult(null)
    setScore(null)
    setPreview(URL.createObjectURL(file))

    // Convert to base64 for Gemma 4
    const reader = new FileReader()
    reader.onload = () => setImage(reader.result.split(',')[1])
    reader.readAsDataURL(file)
  }

  /* ── Score Extraction ────────────────────────── */
  // Pulls health score number from plate response text
  const extractScore = (text) => {
    const match = text.match(/HEALTH SCORE:\s*(\d+)/i)
    return match ? parseInt(match[1]) : null
  }

  /* ── Score Color ─────────────────────────────── */
  const getScoreColor = (s) =>
    s >= 75 ? '#4caf7d' : s >= 50 ? '#c9a84c' : '#c0392b'

  /* ── Analyze ─────────────────────────────────── */
  const handleAnalyze = async () => {
    if (!image) return
    setLoading(true)
    setError(null)

    try {
      const response = await analyzeMeal(image, PROMPTS.analysis)
      setResult(response)
      const healthScore = extractScore(response)
      setScore(healthScore)

      // Save meal to localStorage history
      const meal = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        preview,
        result: response,
        score: healthScore
      }
      const history = JSON.parse(localStorage.getItem('plate_meal_history') || '[]')
      localStorage.setItem('plate_meal_history', JSON.stringify([meal, ...history].slice(0, 30)))
      if (onMealSaved) onMealSaved(meal)

    } catch (err) {
      console.error('plate error:', err)
      setError('plate could not analyze this meal. Try again.')
    }
    setLoading(false)
  }

  /* ── Render ──────────────────────────────────── */
  return (
    <div className="analyzer-container">

      {/* Upload Zone */}
      <div className={`upload-zone ${preview ? 'has-image' : ''}`}
        onClick={() => fileInputRef.current.click()}>
        {preview
          ? <img src={preview} alt="Meal" className="meal-preview" />
          : <div className="upload-prompt">
              <span className="upload-icon">◈</span>
              <p>Photograph your meal</p>
              <p className="upload-sub">Tap to upload — plate will see everything</p>
            </div>
        }
        <input ref={fileInputRef} type="file" accept="image/*"
          onChange={handleImageSelect} style={{ display: 'none' }} />
      </div>

      {error && <p className="analyzer-error">{error}</p>}

      {/* Analyze Button */}
      {image && !result && (
        <button className="analyze-button" onClick={handleAnalyze} disabled={loading}>
          {loading ? 'plate is reading your meal...' : 'Analyze This Meal'}
        </button>
      )}

      {/* Results */}
      {result && (
        <div className="results-panel">

          {/* Score Ring */}
          {score && (
            <div className="score-ring-container">
              <svg className="score-ring" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="54" className="ring-bg" />
                <circle cx="60" cy="60" r="54" className="ring-fill"
                  stroke={getScoreColor(score)}
                  strokeDasharray={`${(score / 100) * 339} 339`} />
              </svg>
              <div className="score-label">
                <span className="score-number" style={{ color: getScoreColor(score) }}>
                  {score}
                </span>
                <span className="score-unit">/100</span>
              </div>
            </div>
          )}

          {/* Analysis Text */}
          <div className="result-text">
            {result.split('\n').map((line, i) => (
              <p key={i} className={line.startsWith('INSIGHT:') ? 'insight-line' : 'result-line'}>
                {line}
              </p>
            ))}
          </div>

          {/* Actions */}
          <div className="result-actions">
            <button className="speak-button" onClick={() => speakResult(result)}>
              ▶ Hear Analysis
            </button>
            <button className="new-meal-button" onClick={() => {
              setImage(null); setPreview(null); setResult(null); setScore(null)
            }}>
              + New Meal
            </button>
          </div>

        </div>
      )}

    </div>
  )
}