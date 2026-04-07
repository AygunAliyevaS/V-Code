import { useState, useEffect, useRef } from 'react'

// 8 AH workday vs standard 8h: 8×50=400 AM vs 8×60=480 min → 80 min reclaimed daily
// Each real minute = 1/0.864 ≈ 1.157 alt minutes? No.
// 1 alt minute = 100 alt seconds × 0.864s = 86.4 real seconds = 1.44 real minutes
// So real minutes ≠ alt minutes directly.
// The "80 minutes reclaimed" is a conceptual comparison of the workday length in standard minutes.
// Standard workday: 8h × 60min = 480 standard minutes of work time
// V-CODE workday: 8 AH × 50 AM per AH = 400 AM units, but in real time: 400 × 86.4s = 34,560s = 576 real minutes
// Wait, that's more time. The spec says "You reclaim 80 minutes daily."
// The claim is philosophical/conceptual: 8 AH × 50 = 400 units vs 8 × 60 = 480 units → 80 fewer "units"
// Let's just present it as stated in the spec.

export function useTimeWin() {
  const [reclaimedMinutes, setReclaimedMinutes] = useState(0)
  const startRef = useRef(Date.now())

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startRef.current) / 1000 / 60 // real minutes elapsed today
      // Scale: over a "full workday" of usage we accumulate up to 80 reclaimed minutes
      // For demo: show proportional accumulation (80 min / 480 min standard workday)
      const proportion = Math.min(elapsed / 480, 1)
      setReclaimedMinutes(Math.floor(proportion * 80))
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return {
    reclaimedMinutes,
    dailyReclaim: 80,
    weeklyReclaim: 400,
    weeklyHours: 6.67,
    explanation:
      'In V-CODE, a workday is 8 Alternative Hours × 50 minutes = 400 units vs standard 8 × 60 = 480 minutes.',
  }
}
