import { useState, useCallback } from 'react'

// ──────────────────────────────────────────────────────────────────────────────
// Bio-Sync Module — TypeScript Interfaces & Logic
// ──────────────────────────────────────────────────────────────────────────────

export type Chronotype = 'morning-lark' | 'neutral' | 'night-owl'

export interface BioSyncConfig {
  chronotype: Chronotype
  /** Offset in Alternative Hours applied to the 20-AH cycle */
  cycleOffsetAH: number
  /** Whether live biometric sync is active */
  liveSyncEnabled: boolean
  /** Current BPM from biometric source (simulated if no real data) */
  currentBPM: number
  /** Current HRV (Heart Rate Variability) in ms */
  currentHRV: number
}

export interface BioSyncState extends BioSyncConfig {
  /** Adjusted Alternative Hour after chronotype offset */
  adjustedAltHour: number
  /** Glow intensity for heartbeat UI (0-1), derived from biometric state */
  glowIntensity: number
  /** Pulse interval in ms, derived from BPM */
  pulseIntervalMs: number
  /** Human-readable chronotype label */
  chronotypeLabel: string
  /** Recommended cycle shift description */
  shiftDescription: string
}

export interface PersonalBiometricOverride {
  enabled: boolean
  restingBPM: number | null
  hrvMs: number | null
}

/**
 * Chronotype offsets for the 20-AH cycle.
 * Morning Lark: shifts cycle 2 AH earlier (wakes at AH ~2 instead of ~4)
 * Night Owl: shifts cycle 2 AH later (wakes at AH ~6 instead of ~4)
 * Neutral: no shift
 */
const CHRONOTYPE_OFFSETS: Record<Chronotype, number> = {
  'morning-lark': -2,
  'neutral': 0,
  'night-owl': 2,
}

const CHRONOTYPE_LABELS: Record<Chronotype, string> = {
  'morning-lark': 'Morning Lark',
  'neutral': 'Neutral',
  'night-owl': 'Night Owl',
}

const SHIFT_DESCRIPTIONS: Record<Chronotype, string> = {
  'morning-lark': 'Cycle shifted 2 AH earlier. Dawn zone starts at AH 2, analytical peak at AH 6.',
  'neutral': 'Standard 20-AH cycle. No offset applied.',
  'night-owl': 'Cycle shifted 2 AH later. Dawn zone starts at AH 6, analytical peak at AH 10.',
}

/** Simulate biometric data when no real source is available */
function simulateBiometrics(altHour: number): { bpm: number; hrv: number } {
  // Resting BPM varies by time: lower during rest (AH 0-4), higher during physical (AH 12-16)
  const baseBPM = 68
  let bpmOffset = 0
  if (altHour < 4) bpmOffset = -8  // Deep rest
  else if (altHour < 7) bpmOffset = -2  // Early/cardiac caution
  else if (altHour >= 8.5 && altHour < 10) bpmOffset = 5  // Analytical focus
  else if (altHour >= 12.5 && altHour < 16) bpmOffset = 15  // Physical peak
  else if (altHour >= 16 && altHour < 18) bpmOffset = -4  // Mellow decline

  // Add slight variation using a pseudo-random factor from time
  const variation = Math.sin(altHour * 3.7) * 3
  const bpm = Math.round(baseBPM + bpmOffset + variation)

  // HRV inversely correlates with stress/activity
  const baseHRV = 55
  const hrvOffset = -bpmOffset * 0.8
  const hrv = Math.round(baseHRV + hrvOffset + Math.cos(altHour * 2.1) * 5)

  return { bpm: Math.max(52, Math.min(120, bpm)), hrv: Math.max(20, Math.min(100, hrv)) }
}

/** Calculate glow intensity from biometric data (0-1) */
function computeGlowIntensity(bpm: number, hrv: number): number {
  // Higher BPM = more intense glow, higher HRV = calmer glow
  const bpmFactor = Math.min((bpm - 50) / 70, 1) // 50-120 BPM mapped to 0-1
  const hrvFactor = 1 - Math.min(hrv / 100, 1)   // Higher HRV = lower intensity
  return Math.max(0.1, Math.min(1, (bpmFactor * 0.6 + hrvFactor * 0.4)))
}

export function useBioSync(altHour: number, personalOverride?: PersonalBiometricOverride) {
  const [chronotype, setChronotype] = useState<Chronotype>('neutral')
  const [liveSyncEnabled, setLiveSyncEnabled] = useState(true)

  const offset = CHRONOTYPE_OFFSETS[chronotype]
  const adjustedAltHour = ((altHour + offset) % 20 + 20) % 20

  const simulated = simulateBiometrics(adjustedAltHour)
  const useOverride =
    personalOverride?.enabled &&
    personalOverride.restingBPM != null &&
    personalOverride.hrvMs != null

  const bpm = useOverride
    ? Math.round((personalOverride.restingBPM ?? simulated.bpm) + Math.sin(adjustedAltHour * 1.7) * 2)
    : simulated.bpm
  const hrv = useOverride
    ? Math.round((personalOverride.hrvMs ?? simulated.hrv) + Math.cos(adjustedAltHour * 1.5) * 2)
    : simulated.hrv
  const glowIntensity = liveSyncEnabled ? computeGlowIntensity(bpm, hrv) : 0.5
  const pulseIntervalMs = liveSyncEnabled ? Math.round(60000 / bpm) : 864

  const setChronotypeType = useCallback((ct: Chronotype) => {
    setChronotype(ct)
  }, [])

  const toggleLiveSync = useCallback(() => {
    setLiveSyncEnabled((prev) => !prev)
  }, [])

  const state: BioSyncState = {
    chronotype,
    cycleOffsetAH: offset,
    liveSyncEnabled,
    currentBPM: bpm,
    currentHRV: hrv,
    adjustedAltHour,
    glowIntensity,
    pulseIntervalMs,
    chronotypeLabel: CHRONOTYPE_LABELS[chronotype],
    shiftDescription: SHIFT_DESCRIPTIONS[chronotype],
  }

  return { ...state, setChronotype: setChronotypeType, toggleLiveSync }
}
