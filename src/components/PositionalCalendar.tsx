import type { ThemeTokens } from '@/hooks/useVClock'
import type { PositionalDay } from '@/hooks/usePositionalCalendar'

interface PositionalCalendarProps {
  year: number
  displayGroup: number
  days: PositionalDay[]
  totalDays: number
  alignmentWindowCount: number
  annualOptimizationHours: number
  totalGroups: number
  nextGroup: () => void
  prevGroup: () => void
  goToToday: () => void
  theme: ThemeTokens
  labels?: {
    title: string
    subtitle: string
    alignmentWindows: string
    optimizationHours: string
    alignmentGap: string
    lunarPhase: string
  }
}

export function PositionalCalendar({
  year,
  displayGroup,
  days,
  totalDays,
  alignmentWindowCount,
  annualOptimizationHours,
  totalGroups,
  nextGroup,
  prevGroup,
  goToToday,
  theme,
  labels,
}: PositionalCalendarProps) {
  const groupStart = displayGroup * 20 + 1
  const groupEnd = Math.min(groupStart + 19, totalDays)

  return (
    <div
      className="rounded-xl p-4"
      style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider opacity-60" style={{ color: theme.text }}>
            {labels?.title ?? 'Positional Calendar'}
          </div>
          <div className="text-xs opacity-40" style={{ color: theme.text }}>
            {year} · {labels?.subtitle ?? 'Lunar-synced 20-day sequence'}
          </div>
        </div>
        <button
          onClick={goToToday}
          className="text-xs px-2 py-1 rounded"
          style={{
            backgroundColor: `${theme.accent}20`,
            color: theme.accent,
            border: `1px solid ${theme.accent}40`,
          }}
        >
          Today
        </button>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={prevGroup}
          disabled={displayGroup === 0}
          className="text-xs px-2 py-1 rounded"
          style={{
            color: displayGroup === 0 ? `${theme.text}40` : theme.text,
            cursor: displayGroup === 0 ? 'not-allowed' : 'pointer',
          }}
        >
          ← Prev
        </button>
        <div className="text-xs font-mono font-bold" style={{ color: theme.accent }}>
          Group {displayGroup + 1} · Day {groupStart}–{groupEnd}
        </div>
        <button
          onClick={nextGroup}
          disabled={displayGroup >= totalGroups - 1}
          className="text-xs px-2 py-1 rounded"
          style={{
            color: displayGroup >= totalGroups - 1 ? `${theme.text}40` : theme.text,
            cursor: displayGroup >= totalGroups - 1 ? 'not-allowed' : 'pointer',
          }}
        >
          Next →
        </button>
      </div>

      {/* Sequential Grid (4x5 grid for 20 days) */}
      <div className="grid grid-cols-5 gap-1 mb-3">
        {days.map((day) => (
          <div
            key={day.position}
            className="relative text-center py-2 px-1 rounded-lg text-xs transition-all"
            style={{
              backgroundColor: day.isToday
                ? `${theme.accent}30`
                : day.isAlignmentGap
                  ? 'rgba(239,68,68,0.1)'
                  : 'transparent',
              border: `1px solid ${
                day.isToday
                  ? theme.accent
                  : day.isAlignmentGap
                    ? 'rgba(239,68,68,0.3)'
                    : `${theme.border}60`
              }`,
            }}
          >
            {/* Sequential position */}
            <div
              className="font-mono font-bold"
              style={{
                color: day.isToday ? theme.accent : day.isAlignmentGap ? '#fca5a5' : theme.text,
                fontSize: '11px',
              }}
            >
              {day.position}
            </div>
            {/* Gregorian date */}
            <div className="opacity-40" style={{ color: theme.text, fontSize: '9px' }}>
              {day.monthName.slice(0, 3)} {day.dayOfMonth}
            </div>
            <div className="opacity-50" style={{ color: theme.text, fontSize: '8px' }}>
              {day.lunarSync.phase}
            </div>
            {day.isAlignmentGap && (
              <div
                className="absolute top-0 right-0 w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: '#ef4444' }}
                title={labels?.alignmentGap ?? 'Optimization Gap'}
              />
            )}
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2">
        <div
          className="rounded-lg p-2 text-center"
          style={{ backgroundColor: `${theme.border}60` }}
        >
          <div className="text-xs opacity-50" style={{ color: theme.text }}>
            {labels?.alignmentWindows ?? 'Alignment Windows'}
          </div>
          <div className="text-lg font-bold" style={{ color: '#fca5a5' }}>
            {alignmentWindowCount}
          </div>
        </div>
        <div
          className="rounded-lg p-2 text-center"
          style={{ backgroundColor: `${theme.border}60` }}
        >
          <div className="text-xs opacity-50" style={{ color: theme.text }}>
            {labels?.optimizationHours ?? 'Optimization Hours/Year'}
          </div>
          <div className="text-lg font-bold" style={{ color: theme.accent }}>
            {annualOptimizationHours}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-3 mt-3">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.accent }} />
          <span className="text-xs opacity-50" style={{ color: theme.text }}>Today</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#ef4444' }} />
          <span className="text-xs opacity-50" style={{ color: theme.text }}>
            {labels?.alignmentGap ?? 'Optimization Gap'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#22d3ee' }} />
          <span className="text-xs opacity-50" style={{ color: theme.text }}>
            {labels?.lunarPhase ?? 'Lunar Phase'}
          </span>
        </div>
      </div>
    </div>
  )
}
