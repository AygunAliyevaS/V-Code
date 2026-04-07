import { useState, useMemo, useCallback } from 'react'

export type LunarPhase = 'New Moon' | 'Waxing' | 'Full Moon' | 'Waning'

export interface LunarSyncWindow {
  phase: LunarPhase
  cycleDay: number
  alignmentScore: number
}

export interface PositionalDay {
  position: number
  date: Date
  dayOfMonth: number
  monthName: string
  isToday: boolean
  isAlignmentGap: boolean
  rationalGroup: number
  positionInGroup: number
  lunarSync: LunarSyncWindow
}

export interface PositionalCalendarState {
  year: number
  todayPosition: number
  displayGroup: number
  days: PositionalDay[]
  totalDays: number
  alignmentWindowCount: number
  annualOptimizationHours: number
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const LUNAR_CYCLE_DAYS = 29.53058867
const KNOWN_NEW_MOON_UTC = Date.UTC(2000, 0, 6, 18, 14, 0)

function getLunarPhase(date: Date): LunarSyncWindow {
  const daysSinceKnownNewMoon = (date.getTime() - KNOWN_NEW_MOON_UTC) / 86_400_000
  const normalized = ((daysSinceKnownNewMoon % LUNAR_CYCLE_DAYS) + LUNAR_CYCLE_DAYS) % LUNAR_CYCLE_DAYS
  const cycleDay = Math.floor(normalized)

  if (normalized < 3.5 || normalized >= 26.5) {
    return { phase: 'New Moon', cycleDay, alignmentScore: 0.95 }
  }
  if (normalized < 11) {
    return { phase: 'Waxing', cycleDay, alignmentScore: 0.78 }
  }
  if (normalized < 18) {
    return { phase: 'Full Moon', cycleDay, alignmentScore: 0.88 }
  }
  return { phase: 'Waning', cycleDay, alignmentScore: 0.72 }
}

function isAlignmentGap(date: Date): boolean {
  const dom = date.getDate()
  const month = date.getMonth()
  const dow = date.getDay()
  const daysInMonth = new Date(date.getFullYear(), month + 1, 0).getDate()

  if ((dom <= 2 || dom >= daysInMonth - 1) && dow !== 0 && dow !== 6) {
    return true
  }

  if ((month === 1 && dom >= 28) || (month === 2 && dom === 1)) {
    return true
  }

  const lunar = getLunarPhase(date)
  return lunar.phase === 'Waning' && lunar.alignmentScore < 0.75
}

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0)
  const diff = date.getTime() - start.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

export function usePositionalCalendar(): PositionalCalendarState & {
  totalGroups: number
  nextGroup: () => void
  prevGroup: () => void
  goToToday: () => void
} {
  const now = new Date()
  const year = now.getFullYear()
  const totalDays = isLeapYear(year) ? 366 : 365
  const todayPosition = getDayOfYear(now)
  const todayGroup = Math.floor((todayPosition - 1) / 20)

  const [displayGroup, setDisplayGroup] = useState(todayGroup)

  const days = useMemo(() => {
    const startPos = displayGroup * 20 + 1
    const endPos = Math.min(startPos + 19, totalDays)
    const result: PositionalDay[] = []

    for (let pos = startPos; pos <= endPos; pos++) {
      const date = new Date(year, 0, pos)
      result.push({
        position: pos,
        date,
        dayOfMonth: date.getDate(),
        monthName: MONTH_NAMES[date.getMonth()],
        isToday: pos === todayPosition,
        isAlignmentGap: isAlignmentGap(date),
        rationalGroup: displayGroup,
        positionInGroup: pos - startPos,
        lunarSync: getLunarPhase(date),
      })
    }

    return result
  }, [displayGroup, year, totalDays, todayPosition])

  const alignmentWindowCount = useMemo(() => {
    let count = 0
    for (let pos = 1; pos <= totalDays; pos++) {
      const date = new Date(year, 0, pos)
      if (isAlignmentGap(date)) count++
    }
    return count
  }, [year, totalDays])

  const annualOptimizationHours = Math.round(alignmentWindowCount * 0.5)
  const totalGroups = Math.ceil(totalDays / 20)

  const nextGroup = useCallback(() => {
    setDisplayGroup((g) => Math.min(g + 1, totalGroups - 1))
  }, [totalGroups])

  const prevGroup = useCallback(() => {
    setDisplayGroup((g) => Math.max(g - 1, 0))
  }, [])

  const goToToday = useCallback(() => {
    setDisplayGroup(todayGroup)
  }, [todayGroup])

  return {
    year,
    todayPosition,
    displayGroup,
    days,
    totalDays,
    alignmentWindowCount,
    annualOptimizationHours,
    totalGroups,
    nextGroup,
    prevGroup,
    goToToday,
  }
}
