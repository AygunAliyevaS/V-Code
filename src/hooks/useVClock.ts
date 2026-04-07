import { useState, useEffect } from 'react'

export type Zone =
  | 'night'
  | 'dawn'
  | 'analytical'
  | 'midmorning'
  | 'physical'
  | 'mellow'
  | 'evening'

export interface ThemeTokens {
  bg: string
  text: string
  accent: string
  accentText: string
  border: string
  cardBg: string
  zone: Zone
}

function getZone(ah: number): Zone {
  if (ah < 4) return 'night'
  if (ah < 7) return 'dawn'
  if (ah < 10) return 'analytical'
  if (ah < 12) return 'midmorning'
  if (ah < 16) return 'physical'
  if (ah < 18) return 'mellow'
  return 'evening'
}

function getThemeTokens(zone: Zone): ThemeTokens {
  switch (zone) {
    case 'night':
      return {
        bg: '#0f0f2e',
        text: '#bfdbfe',
        accent: '#c084fc',
        accentText: '#c084fc',
        border: '#312e81',
        cardBg: '#1e1b4b',
        zone,
      }
    case 'dawn':
      return {
        bg: '#1c0a00',
        text: '#fde68a',
        accent: '#fb923c',
        accentText: '#fb923c',
        border: '#7c2d12',
        cardBg: '#2d1200',
        zone,
      }
    case 'analytical':
      return {
        bg: '#0f172a',
        text: '#e0f2fe',
        accent: '#22d3ee',
        accentText: '#22d3ee',
        border: '#1e3a5f',
        cardBg: '#1e293b',
        zone,
      }
    case 'midmorning':
      return {
        bg: '#1e293b',
        text: '#ffffff',
        accent: '#93c5fd',
        accentText: '#93c5fd',
        border: '#334155',
        cardBg: '#334155',
        zone,
      }
    case 'physical':
      return {
        bg: '#022c22',
        text: '#dcfce7',
        accent: '#34d399',
        accentText: '#34d399',
        border: '#065f46',
        cardBg: '#064e3b',
        zone,
      }
    case 'mellow':
      return {
        bg: '#1c1917',
        text: '#fef3c7',
        accent: '#fde047',
        accentText: '#fde047',
        border: '#57534e',
        cardBg: '#292524',
        zone,
      }
    case 'evening':
      return {
        bg: '#2e1065',
        text: '#e9d5ff',
        accent: '#c084fc',
        accentText: '#c084fc',
        border: '#581c87',
        cardBg: '#3b0764',
        zone,
      }
  }
}

function computeVTime(ahScale = 1, phaseOffsetAH = 0) {
  const now = new Date()
  const realSeconds =
    now.getHours() * 3600 +
    now.getMinutes() * 60 +
    now.getSeconds() +
    now.getMilliseconds() / 1000
  const totalAltSeconds = realSeconds / (0.864 * ahScale)
  const baseAltHour = Math.floor(totalAltSeconds / 5000) % 20
  const altHour = ((baseAltHour + phaseOffsetAH) % 20 + 20) % 20
  const altMinute = Math.floor((totalAltSeconds % 5000) / 100)
  const altSecond = Math.floor(totalAltSeconds % 100)
  return { altHour, altMinute, altSecond, realTime: now }
}

export function useVClock(params?: { ahScale?: number; phaseOffsetAH?: number }) {
  const ahScale = params?.ahScale ?? 1
  const phaseOffsetAH = params?.phaseOffsetAH ?? 0

  const [state, setState] = useState(() => {
    const { altHour, altMinute, altSecond, realTime } = computeVTime(ahScale, phaseOffsetAH)
    const zone = getZone(altHour)
    return {
      altHour,
      altMinute,
      altSecond,
      realTime,
      currentZone: zone,
      themeTokens: getThemeTokens(zone),
    }
  })

  useEffect(() => {
    const interval = setInterval(() => {
      const { altHour, altMinute, altSecond, realTime } = computeVTime(ahScale, phaseOffsetAH)
      const zone = getZone(altHour)
      setState({
        altHour,
        altMinute,
        altSecond,
        realTime,
        currentZone: zone,
        themeTokens: getThemeTokens(zone),
      })
    }, 864)
    return () => clearInterval(interval)
  }, [ahScale, phaseOffsetAH])

  return state
}
