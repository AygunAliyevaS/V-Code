import { useState, useCallback } from 'react'

// ──────────────────────────────────────────────────────────────────────────────
// Medical Dosage Engine — Convert standard time intervals to V-CODE decimal
// ──────────────────────────────────────────────────────────────────────────────

export interface DosageConversion {
  /** Standard interval in hours and minutes */
  standardHours: number
  standardMinutes: number
  /** Converted V-CODE interval */
  altHours: number
  altMinutes: number
  altSeconds: number
  /** Total alternative seconds for the interval */
  totalAltSeconds: number
  /** Human-readable V-CODE interval */
  displayInterval: string
  /** Real-world seconds for one V-CODE tick */
  realSecondsPerAltSecond: number
}

/**
 * Mathematical logic for the Medical Dosage Converter:
 *
 * Standard → V-CODE conversion:
 *   1 real second = 1/0.864 alternative seconds ≈ 1.1574 AS
 *   1 real minute = 60/0.864 AS ≈ 69.44 AS
 *   1 real hour = 3600/0.864 AS ≈ 4166.67 AS
 *
 * V-CODE units:
 *   1 Alternative Hour (AH) = 5000 AS = 50 AM
 *   1 Alternative Minute (AM) = 100 AS
 *   1 Alternative Second (AS) = 0.864 real seconds
 *
 * So for a dosage interval of H hours and M minutes:
 *   totalRealSeconds = H * 3600 + M * 60
 *   totalAltSeconds = totalRealSeconds / 0.864
 *   AH = floor(totalAltSeconds / 5000)
 *   remaining = totalAltSeconds % 5000
 *   AM = floor(remaining / 100)
 *   AS = floor(remaining % 100)
 */
export function convertDosageInterval(hours: number, minutes: number): DosageConversion {
  const totalRealSeconds = hours * 3600 + minutes * 60
  const totalAltSeconds = totalRealSeconds / 0.864

  const altHours = Math.floor(totalAltSeconds / 5000)
  const remainder = totalAltSeconds % 5000
  const altMinutes = Math.floor(remainder / 100)
  const altSeconds = Math.floor(remainder % 100)

  const parts: string[] = []
  if (altHours > 0) parts.push(`${altHours} AH`)
  if (altMinutes > 0) parts.push(`${altMinutes} AM`)
  if (altSeconds > 0) parts.push(`${altSeconds} AS`)
  const displayInterval = parts.length > 0 ? parts.join(' ') : '0 AS'

  return {
    standardHours: hours,
    standardMinutes: minutes,
    altHours,
    altMinutes,
    altSeconds,
    totalAltSeconds: Math.floor(totalAltSeconds),
    displayInterval,
    realSecondsPerAltSecond: 0.864,
  }
}

// Common medical dosage intervals for quick reference
export const COMMON_INTERVALS = [
  { label: 'Every 4 hours', hours: 4, minutes: 0 },
  { label: 'Every 6 hours', hours: 6, minutes: 0 },
  { label: 'Every 8 hours', hours: 8, minutes: 0 },
  { label: 'Every 12 hours', hours: 12, minutes: 0 },
  { label: 'Every 24 hours', hours: 24, minutes: 0 },
  { label: 'Every 30 minutes', hours: 0, minutes: 30 },
  { label: 'Every 90 minutes', hours: 1, minutes: 30 },
]

export function useMedicalDosage() {
  const [hours, setHours] = useState(4)
  const [minutes, setMinutes] = useState(0)

  const conversion = convertDosageInterval(hours, minutes)

  const setFromPreset = useCallback((h: number, m: number) => {
    setHours(h)
    setMinutes(m)
  }, [])

  return { hours, minutes, setHours, setMinutes, setFromPreset, conversion }
}

// ──────────────────────────────────────────────────────────────────────────────
// Athletic Burn Tracker — Calorie expenditure on 864ms tick during peak window
// ──────────────────────────────────────────────────────────────────────────────

export interface AthleticBurnState {
  /** Whether currently in the physical peak window (AH 12.5-16) */
  inPeakWindow: boolean
  /** Alternative seconds elapsed in this peak session */
  altSecondsElapsed: number
  /** Estimated calories burned (using 864ms tick) */
  caloriesBurned: number
  /** Current burn rate per Alternative Minute */
  burnRatePerAM: number
  /** Activity intensity level */
  intensity: 'low' | 'moderate' | 'high'
  /** Peak window progress (0-1) */
  peakProgress: number
  /** Time remaining in peak window in AM */
  remainingAM: number
}

// Calorie rates per real second for different intensities
const CALORIE_RATES: Record<string, number> = {
  low: 0.05,       // ~3 cal/real-min (walking)
  moderate: 0.12,  // ~7.2 cal/real-min (jogging)
  high: 0.22,      // ~13.2 cal/real-min (sprinting/HIIT)
}

export function useAthleticBurn(altHour: number) {
  const [intensity, setIntensity] = useState<'low' | 'moderate' | 'high'>('moderate')
  const [altSecondsElapsed, setAltSecondsElapsed] = useState(0)
  const [isTracking, setIsTracking] = useState(false)

  // Physical peak: AH 12.5 to AH 16
  const inPeakWindow = altHour >= 12.5 && altHour < 16

  // Peak window spans 3.5 AH = 17,500 AS
  const peakStartAH = 12.5
  const peakEndAH = 16

  const peakProgress = inPeakWindow
    ? Math.min((altHour - peakStartAH) / (peakEndAH - peakStartAH), 1)
    : 0

  const remainingAM = inPeakWindow
    ? Math.floor(((peakEndAH - altHour) * 5000) / 100)
    : 0

  // Calories: each AS = 0.864 real seconds, so calories = AS * 0.864 * rate_per_real_second
  const caloriesBurned = Math.round(altSecondsElapsed * 0.864 * CALORIE_RATES[intensity])

  // Burn rate per AM (100 AS): 100 * 0.864 * rate = 86.4 * rate calories per AM
  const burnRatePerAM = Math.round(100 * 0.864 * CALORIE_RATES[intensity] * 10) / 10

  const startTracking = useCallback(() => {
    setIsTracking(true)
    setAltSecondsElapsed(0)
  }, [])

  const stopTracking = useCallback(() => {
    setIsTracking(false)
  }, [])

  const tick = useCallback(() => {
    if (isTracking && inPeakWindow) {
      setAltSecondsElapsed((prev) => prev + 1)
    }
  }, [isTracking, inPeakWindow])

  return {
    inPeakWindow,
    altSecondsElapsed,
    caloriesBurned,
    burnRatePerAM,
    intensity,
    peakProgress,
    remainingAM,
    isTracking,
    setIntensity,
    startTracking,
    stopTracking,
    tick,
  }
}
