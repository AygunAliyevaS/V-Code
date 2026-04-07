import { useState, useEffect, useRef, useCallback } from 'react'

const SECONDARY_PROMPTS = [
  'Your attention is the most valuable resource you possess.',
  'Are your current tasks aligned with your Three Pillars?',
  'Rest is not a reward — it is a biological requirement.',
  'Distraction is not laziness. It is a signal your environment needs redesign.',
  'The quality of your presence determines the quality of your output.',
]

const PRIMARY_PROMPT =
  'Stop for a moment. Seriously consider who and where you are.'

// Interstitial fires every 50 AM = 4,320,000ms ≈ 72 real minutes
const INTERSTITIAL_INTERVAL = 4_320_000

export function usePhilosophicalPrompt() {
  const [visible, setVisible] = useState(false)
  const [primaryMessage, setPrimaryMessage] = useState(PRIMARY_PROMPT)
  const [secondaryMessage, setSecondaryMessage] = useState('')
  const lastShownRef = useRef<number>(Date.now())

  const pickPrompts = useCallback(() => {
    setPrimaryMessage(PRIMARY_PROMPT)
    const idx = Math.floor(Math.random() * SECONDARY_PROMPTS.length)
    setSecondaryMessage(SECONDARY_PROMPTS[idx])
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now()
      if (now - lastShownRef.current >= INTERSTITIAL_INTERVAL) {
        lastShownRef.current = now
        pickPrompts()
        setVisible(true)
      }
    }, 60_000) // check every minute
    return () => clearInterval(interval)
  }, [pickPrompts])

  const dismiss = useCallback(() => {
    setVisible(false)
  }, [])

  // Show initial prompt after 90 seconds so users can experience it
  useEffect(() => {
    const timer = setTimeout(() => {
      pickPrompts()
      setVisible(true)
    }, 90_000)
    return () => clearTimeout(timer)
  }, [pickPrompts])

  return { visible, primaryMessage, secondaryMessage, dismiss }
}
