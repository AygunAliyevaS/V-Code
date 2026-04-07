import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'vcode-ah-scale'

function clampScale(value: number) {
  return Math.min(1.05, Math.max(0.95, value))
}

export function useVCodeCustomizer() {
  const [ahScale, setAhScale] = useState<number>(() => {
    if (typeof window === 'undefined') return 1
    const raw = Number(window.localStorage.getItem(STORAGE_KEY) ?? '1')
    return Number.isFinite(raw) ? clampScale(raw) : 1
  })

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, String(ahScale))
  }, [ahScale])

  const decimalRatio = useMemo(() => ({ altSecondsPerMinute: 100, altMinutesPerHour: 50 }), [])

  const altSecondDurationSec = 0.864 * ahScale
  const altHourDurationMinutes = (altSecondDurationSec * 5000) / 60

  return {
    ahScale,
    setAhScale: (value: number) => setAhScale(clampScale(value)),
    resetScale: () => setAhScale(1),
    altSecondDurationSec,
    altHourDurationMinutes,
    decimalRatio,
  }
}
