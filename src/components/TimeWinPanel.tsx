import type { ThemeTokens } from '@/hooks/useVClock'
import type { BiorhythmState } from '@/hooks/useBiorhythm'

interface TimeWinPanelProps {
  reclaimedMinutes: number
  dailyReclaim: number
  weeklyReclaim: number
  weeklyHours: number
  explanation: string
  altHour: number
  biorhythm: BiorhythmState
  theme: ThemeTokens
}

export function TimeWinPanel({
  reclaimedMinutes,
  dailyReclaim,
  weeklyReclaim,
  weeklyHours,
  explanation,
  altHour,
  biorhythm,
  theme,
}: TimeWinPanelProps) {
  const uiModeLabel =
    biorhythm.uiMode === 'sharp'
      ? 'Sharp Mode'
      : biorhythm.uiMode === 'mellow'
        ? 'Mellow Tempo'
        : biorhythm.uiMode === 'rest'
          ? 'Rest Mode'
          : 'Normal Mode'

  const uiModeDesc =
    biorhythm.uiMode === 'sharp'
      ? 'Peak performance window. High contrast, tight focus. Prioritize deep work.'
      : biorhythm.uiMode === 'mellow'
        ? 'Brain entering decline phase. Reduce cognitive load. Slow down. Reflect.'
        : biorhythm.uiMode === 'rest'
          ? 'Full rest mode. Melatonin elevated. Minimize screen exposure.'
          : 'Maintain steady rhythm. Transition between primary zones.'

  return (
    <div className="flex flex-col gap-4 p-4 h-full overflow-y-auto" style={{ color: theme.text }}>
      <h2 className="text-xs font-bold tracking-widest uppercase opacity-70">
        Time Win
      </h2>

      {/* 8-Hour Win stat */}
      <div
        className="rounded-xl p-4"
        style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
      >
        <div className="text-xs font-bold uppercase tracking-wider opacity-60 mb-2">
          Your 8-Hour Win
        </div>
        <div className="text-4xl font-bold mb-1" style={{ color: theme.accent }}>
          {dailyReclaim}
          <span className="text-lg font-normal opacity-70"> min</span>
        </div>
        <div className="text-xs opacity-60 leading-relaxed">{explanation}</div>
      </div>

      {/* Live reclaimed counter */}
      <div
        className="rounded-xl p-4"
        style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
      >
        <div className="text-xs opacity-60 mb-2">Today you have reclaimed</div>
        <div
          className="text-3xl font-bold font-mono"
          style={{ color: theme.accent }}
        >
          {reclaimedMinutes}
          <span className="text-base font-normal opacity-70"> min</span>
        </div>
        <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: theme.border }}>
          <div
            className="h-full rounded-full"
            style={{
              width: `${(reclaimedMinutes / dailyReclaim) * 100}%`,
              backgroundColor: theme.accent,
              transition: 'width 2s ease',
            }}
          />
        </div>
        <div className="text-xs opacity-50 mt-1">of {dailyReclaim} minutes</div>
      </div>

      {/* Weekly stat */}
      <div
        className="rounded-xl p-4"
        style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
      >
        <div className="text-xs opacity-60 mb-2">Across a 5-day week</div>
        <div className="text-2xl font-bold" style={{ color: theme.accent }}>
          {weeklyReclaim} min
        </div>
        <div className="text-xs opacity-60">
          Nearly {weeklyHours.toFixed(0)} standard hours returned to you
        </div>
      </div>

      {/* Current UI mode */}
      <div
        className="rounded-xl p-4"
        style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
      >
        <div className="text-xs opacity-60 uppercase tracking-wider mb-2">Current Mode</div>
        <div className="text-base font-bold mb-1" style={{ color: theme.accent }}>
          {uiModeLabel}
        </div>
        <div className="text-xs opacity-60 leading-relaxed">{uiModeDesc}</div>
      </div>

      {/* AH progress */}
      <div
        className="rounded-xl p-4"
        style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
      >
        <div className="flex justify-between text-xs opacity-60 mb-2">
          <span>Day Progress</span>
          <span>AH {altHour} / 20</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: theme.border }}>
          <div
            className="h-full rounded-full"
            style={{
              width: `${(altHour / 20) * 100}%`,
              backgroundColor: theme.accent,
              transition: 'width 1s ease',
            }}
          />
        </div>
        <div className="grid grid-cols-5 mt-1">
          {[0, 4, 8, 12, 16, 20].map((h) => (
            <span key={h} className="text-xs opacity-30 text-center">{h}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
