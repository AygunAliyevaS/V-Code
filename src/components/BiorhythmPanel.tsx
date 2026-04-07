import type { ThemeTokens } from '@/hooks/useVClock'
import { getMelatoninLevel, getCortisolLevel } from '@/hooks/useBiorhythm'
import type { BiorhythmState } from '@/hooks/useBiorhythm'

interface BiorhythmPanelProps {
  altHour: number
  biorhythm: BiorhythmState
  theme: ThemeTokens
}

const SVG_W = 280
const SVG_H = 110
const AH_COUNT = 20

function ahToX(ah: number) {
  return (ah / AH_COUNT) * SVG_W
}

function levelToY(level: number) {
  return SVG_H - level * (SVG_H - 10) - 5
}

function buildPath(fn: (ah: number) => number, steps = 100): string {
  const pts: string[] = []
  for (let i = 0; i <= steps; i++) {
    const ah = (i / steps) * AH_COUNT
    const x = ahToX(ah)
    const y = levelToY(fn(ah))
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`)
  }
  return 'M ' + pts.join(' L ')
}

const ZONES = [
  {
    start: 0,
    end: 7,
    label: '⚠️ Cardiac Risk',
    color: 'rgba(239,68,68,0.12)',
    border: 'rgba(239,68,68,0.4)',
  },
  {
    start: 8.5,
    end: 10,
    label: '🧠 Deep Focus',
    color: 'rgba(34,211,238,0.12)',
    border: 'rgba(34,211,238,0.4)',
  },
  {
    start: 12.5,
    end: 16,
    label: '💪 Physical',
    color: 'rgba(52,211,153,0.12)',
    border: 'rgba(52,211,153,0.4)',
  },
]

export function BiorhythmPanel({ altHour, biorhythm, theme }: BiorhythmPanelProps) {
  const melatoninPath = buildPath(getMelatoninLevel)
  const cortisolPath = buildPath(getCortisolLevel)
  const currentX = ahToX(altHour)

  return (
    <div
      className="flex flex-col gap-4 p-4 h-full overflow-y-auto"
      style={{ color: theme.text }}
    >
      <h2 className="text-xs font-bold tracking-widest uppercase opacity-70">
        Biological Sync
      </h2>

      {/* Hormone curves */}
      <div
        className="rounded-lg p-3"
        style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
      >
        <div className="text-xs opacity-60 mb-2">Hormone Levels · 20 AH Cycle</div>
        <svg
          width="100%"
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Zone bands */}
          {ZONES.map((z) => (
            <g key={z.label}>
              <rect
                x={ahToX(z.start)}
                y={0}
                width={ahToX(z.end) - ahToX(z.start)}
                height={SVG_H}
                fill={z.color}
              />
              <line
                x1={ahToX(z.start)}
                y1={0}
                x2={ahToX(z.start)}
                y2={SVG_H}
                stroke={z.border}
                strokeWidth="1"
                strokeDasharray="3,3"
              />
              <line
                x1={ahToX(z.end)}
                y1={0}
                x2={ahToX(z.end)}
                y2={SVG_H}
                stroke={z.border}
                strokeWidth="1"
                strokeDasharray="3,3"
              />
            </g>
          ))}

          {/* Melatonin curve */}
          <path
            d={melatoninPath}
            stroke="#818cf8"
            strokeWidth="2"
            fill="none"
            strokeLinejoin="round"
          />

          {/* Cortisol curve */}
          <path
            d={cortisolPath}
            stroke="#fb923c"
            strokeWidth="2"
            fill="none"
            strokeLinejoin="round"
          />

          {/* Current time marker */}
          <line
            x1={currentX}
            y1={0}
            x2={currentX}
            y2={SVG_H}
            stroke={theme.accent}
            strokeWidth="1.5"
          />
          <circle
            cx={currentX}
            cy={levelToY(getMelatoninLevel(altHour))}
            r="3"
            fill="#818cf8"
          />
          <circle
            cx={currentX}
            cy={levelToY(getCortisolLevel(altHour))}
            r="3"
            fill="#fb923c"
          />

          {/* AH axis labels */}
          {[0, 5, 10, 15, 20].map((ah) => (
            <text
              key={ah}
              x={ahToX(ah)}
              y={SVG_H - 1}
              fontSize="7"
              fill={theme.text}
              opacity={0.5}
              textAnchor="middle"
            >
              {ah}
            </text>
          ))}
        </svg>

        {/* Legend */}
        <div className="flex gap-4 mt-2">
          <div className="flex items-center gap-1">
            <div className="w-3 h-0.5 rounded" style={{ backgroundColor: '#818cf8' }} />
            <span className="text-xs opacity-60">Melatonin</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-0.5 rounded" style={{ backgroundColor: '#fb923c' }} />
            <span className="text-xs opacity-60">Cortisol</span>
          </div>
        </div>
      </div>

      {/* Current zone */}
      <div
        className="rounded-lg p-3"
        style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
      >
        <div className="text-lg mb-1">{biorhythm.zoneIcon}</div>
        <div className="text-sm font-semibold" style={{ color: theme.accent }}>
          {biorhythm.zoneLabel}
        </div>
        {biorhythm.warningMessage && (
          <div className="mt-2 text-xs p-2 rounded" style={{
            backgroundColor: 'rgba(239,68,68,0.15)',
            color: '#fca5a5',
            border: '1px solid rgba(239,68,68,0.3)',
          }}>
            {biorhythm.warningMessage}
          </div>
        )}
      </div>

      {/* Hormone levels */}
      <div
        className="rounded-lg p-3 space-y-3"
        style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
      >
        <HormoneBar label="Melatonin" level={biorhythm.melatoninLevel} color="#818cf8" theme={theme} />
        <HormoneBar label="Cortisol" level={biorhythm.cortisolLevel} color="#fb923c" theme={theme} />
      </div>

      {/* Zone guide */}
      <div
        className="rounded-lg p-3 space-y-2"
        style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
      >
        <div className="text-xs font-bold opacity-60 uppercase tracking-wider mb-2">Zone Guide</div>
        {ZONES.map((z) => (
          <div key={z.label} className="text-xs flex items-start gap-2">
            <div
              className="w-2 h-2 rounded-full mt-0.5 flex-shrink-0"
              style={{ backgroundColor: z.border }}
            />
            <div>
              <span className="font-medium">{z.label}</span>
              <span className="opacity-50"> · AH {z.start}–{z.end}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function HormoneBar({
  label,
  level,
  color,
  theme,
}: {
  label: string
  level: number
  color: string
  theme: ThemeTokens
}) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1" style={{ color: theme.text }}>
        <span className="opacity-70">{label}</span>
        <span style={{ color }}>{Math.round(level * 100)}%</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: theme.border }}>
        <div
          className="h-full rounded-full"
          style={{
            width: `${level * 100}%`,
            backgroundColor: color,
            transition: 'width 1s ease',
          }}
        />
      </div>
    </div>
  )
}
