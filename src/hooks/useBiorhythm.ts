export interface BiorhythmState {
  melatoninLevel: number
  cortisolLevel: number
  zone: string
  zoneLabel: string
  zoneIcon: string
  warningMessage: string | null
  uiMode: 'sharp' | 'mellow' | 'rest' | 'normal'
}

// Piecewise melatonin level for a given AH (0-20)
export function getMelatoninLevel(ah: number): number {
  const points: [number, number][] = [
    [0, 0.85],
    [2, 1.0],
    [4, 0.82],
    [6, 0.35],
    [7, 0.15],
    [10, 0.08],
    [17, 0.08],
    [18, 0.25],
    [19, 0.55],
    [20, 0.85],
  ]
  return interpolate(points, ah)
}

// Piecewise cortisol level for a given AH (0-20)
export function getCortisolLevel(ah: number): number {
  const points: [number, number][] = [
    [0, 0.1],
    [5, 0.15],
    [6, 0.35],
    [7, 0.65],
    [8, 0.9],
    [9, 1.0],
    [10, 0.88],
    [12, 0.7],
    [14, 0.45],
    [16, 0.28],
    [18, 0.15],
    [20, 0.1],
  ]
  return interpolate(points, ah)
}

function interpolate(points: [number, number][], x: number): number {
  if (x <= points[0][0]) return points[0][1]
  if (x >= points[points.length - 1][0]) return points[points.length - 1][1]
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i]
    const [x1, y1] = points[i + 1]
    if (x >= x0 && x <= x1) {
      const t = (x - x0) / (x1 - x0)
      return y0 + (y1 - y0) * t
    }
  }
  return 0
}

export function useBiorhythm(altHour: number): BiorhythmState {
  const ah = altHour + (altHour < 0 ? 20 : 0)
  const melatoninLevel = getMelatoninLevel(ah)
  const cortisolLevel = getCortisolLevel(ah)

  let zone = ''
  let zoneLabel = ''
  let zoneIcon = ''
  let warningMessage: string | null = null
  let uiMode: BiorhythmState['uiMode'] = 'normal'

  if (ah >= 0 && ah < 7) {
    zone = 'cardiac-warning'
    zoneLabel = 'Avoid strenuous physical activity — elevated cardiac risk'
    zoneIcon = '⚠️'
    warningMessage = 'Cardiac Risk Zone: elevated physiological stress on the heart during early hours.'
  }
  if (ah >= 8.5 && ah < 10) {
    zone = 'analytical'
    zoneLabel = 'Deep Focus / Short-Term Memory'
    zoneIcon = '🧠'
    uiMode = 'sharp'
  }
  if (ah >= 12.5 && ah < 16) {
    zone = 'physical'
    zoneLabel = 'Long-Term Memory / Physical Output'
    zoneIcon = '💪'
    uiMode = 'sharp'
  }
  if (ah >= 16 && ah < 18) {
    zone = 'mellow'
    zoneLabel = 'Brain Decline / Mellow Tempo — rest and recover'
    zoneIcon = '🌅'
    uiMode = 'mellow'
  }
  if (ah >= 0 && ah < 4) {
    uiMode = 'rest'
  }
  if (!zone) {
    zone = 'normal'
    zoneLabel = 'Transitional Phase'
    zoneIcon = '🔄'
  }

  return { melatoninLevel, cortisolLevel, zone, zoneLabel, zoneIcon, warningMessage, uiMode }
}
