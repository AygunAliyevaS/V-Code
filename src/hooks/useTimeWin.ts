import { useState, useEffect, useRef, useCallback } from 'react'

// 8 AH workday vs standard 8h: 8×50=400 AM vs 8×60=480 min → 80 min reclaimed daily
// The "80 minutes reclaimed" is a conceptual comparison of the workday length in standard minutes.
// Standard workday: 8h × 60min = 480 standard minutes of work time
// V-CODE workday: 8 AH × 50 AM per AH = 400 AM units → 80 fewer "units"

export interface TimeWinState {
  reclaimedMinutes: number
  dailyReclaim: number
  weeklyReclaim: number
  weeklyHours: number
  explanation: string
  /** Whether the Creative Overflow Vault is unlocked (at 50+ AM reclaimed) */
  vaultUnlocked: boolean
  /** AM accumulated toward the vault threshold */
  vaultProgress: number
  /** Vault threshold in AM (1 full AH = 50 AM) */
  vaultThreshold: number
  /** Life Extension: standard weeks of active life reclaimed annually */
  lifeExtensionWeeks: number
  /** Life Extension: standard hours reclaimed annually */
  lifeExtensionHours: number
  /** Life Extension: explanation of the projection */
  lifeExtensionExplanation: string
  /** Whether the vault workspace is visible */
  vaultWorkspaceOpen: boolean
  toggleVaultWorkspace: () => void
}

/**
 * Life Extension Projection:
 * - Daily reclaim: 80 standard minutes
 * - Annual reclaim: 80 × 365 = 29,200 minutes = 486.67 hours
 * - In standard weeks (assuming 16 active hours/day): 486.67 / (16 × 7) = ~4.35 weeks
 */
const ANNUAL_RECLAIM_MINUTES = 80 * 365
const ANNUAL_RECLAIM_HOURS = ANNUAL_RECLAIM_MINUTES / 60
const ACTIVE_HOURS_PER_WEEK = 16 * 7
const LIFE_EXTENSION_WEEKS = ANNUAL_RECLAIM_HOURS / ACTIVE_HOURS_PER_WEEK

export function useTimeWin(): TimeWinState {
  const [reclaimedMinutes, setReclaimedMinutes] = useState(0)
  const [vaultWorkspaceOpen, setVaultWorkspaceOpen] = useState(false)
  const startRef = useRef(Date.now())

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startRef.current) / 1000 / 60
      const proportion = Math.min(elapsed / 480, 1)
      setReclaimedMinutes(Math.floor(proportion * 80))
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  // Vault unlocks when user reclaims 50+ AM (1 full Alternative Hour)
  const vaultThreshold = 50
  const vaultProgress = Math.min(reclaimedMinutes, vaultThreshold)
  const vaultUnlocked = reclaimedMinutes >= vaultThreshold

  const toggleVaultWorkspace = useCallback(() => {
    if (vaultUnlocked) setVaultWorkspaceOpen((prev) => !prev)
  }, [vaultUnlocked])

  return {
    reclaimedMinutes,
    dailyReclaim: 80,
    weeklyReclaim: 400,
    weeklyHours: 6.67,
    explanation:
      'In V-CODE, a workday is 8 Alternative Hours × 50 minutes = 400 units vs standard 8 × 60 = 480 minutes.',
    vaultUnlocked,
    vaultProgress,
    vaultThreshold,
    lifeExtensionWeeks: Math.round(LIFE_EXTENSION_WEEKS * 100) / 100,
    lifeExtensionHours: Math.round(ANNUAL_RECLAIM_HOURS * 10) / 10,
    lifeExtensionExplanation: `80 min/day × 365 days = ${ANNUAL_RECLAIM_MINUTES.toLocaleString()} min/year = ${Math.round(ANNUAL_RECLAIM_HOURS)} hours. At 16 active hours/day, that's ${LIFE_EXTENSION_WEEKS.toFixed(1)} weeks of conscious life reclaimed annually.`,
    vaultWorkspaceOpen,
    toggleVaultWorkspace,
  }
}
