// ------ plate.js -------------------------------------------
// Handles ALL communication with Google AI Studio using Gemma 4.
// Free tier, generous limits, multimodal image support.
// One place to fix if anything changes.
// ----------------------------------------------------------

const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY
const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemma-4-26b-a4b-it:generateContent'

export const PROMPTS = {
  analysis: `You are PLATE. Analyze the meal image. Reply with ONLY these 5 lines, no other text:

INGREDIENTS: list what you see
HEALTH SCORE: number/100
NUTRIENTS: key nutrients
HIDDEN RISKS: hidden risks
INSIGHT: one sentence

No thinking. No explanation. Just the 5 lines.`,

  pattern: `You are PLATE — a premium AI food guardian.
You have been shown a user's meal history over several days.
Identify the single most important pattern you see — good or bad.
Speak in 2-3 sentences. Start with "I've noticed..." and end with one actionable recommendation.`,

  welcome: `You are PLATE — a premium AI food guardian.
Greet the user warmly in exactly 2 sentences.
Make them feel like they just walked into the most exclusive wellness experience of their life.`
}

export async function analyzeMeal(imageBase64, prompt) {
  const parts = imageBase64
    ? [
        { inline_data: { mime_type: 'image/jpeg', data: imageBase64 } },
        { text: 'Analyze this meal for me.' }
      ]
    : [{ text: 'Analyze my meal history and identify patterns.' }]

  const response = await fetch(`${BASE_URL}?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: prompt }] },
      contents: [{ role: 'user', parts }],
      generationConfig: { maxOutputTokens: 1000 }
    })
  })

  const data = await response.json()
  console.log('Google AI response:', data)
  const raw = data.candidates?.[0]?.content?.parts?.find(p => !p.thought)?.text || ''
  
  return raw || 'PLATE is recalibrating. Try again.'
}

export function speakResult(text) {
  try {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.9
    utterance.pitch = 1.0
    utterance.volume = 1
    const voices = window.speechSynthesis.getVoices()
    const preferredVoice = voices.find(v =>
      v.name.includes('Google UK English Female') ||
      v.name.includes('Samantha') ||
      v.name.includes('Karen')
    )
    if (preferredVoice) utterance.voice = preferredVoice
    window.speechSynthesis.speak(utterance)
  } catch (err) {
    console.error('plate voice error:', err)
  }
}