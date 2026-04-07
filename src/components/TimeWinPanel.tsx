import { useState } from 'react'
import type { ThemeTokens } from '@/hooks/useVClock'
import type { BiorhythmState } from '@/hooks/useBiorhythm'
import type { TimeWinState } from '@/hooks/useTimeWin'

interface TimeWinPanelProps {
  timeWin: TimeWinState
  altHour: number
  biorhythm: BiorhythmState
  theme: ThemeTokens
  pricingLabels?: {
    title: string
    core: string
    pro: string
    elite: string
    tagline: string
  }
}

export function TimeWinPanel({
  timeWin,
  altHour,
  biorhythm,
  theme,
  pricingLabels,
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
          {timeWin.dailyReclaim}
          <span className="text-lg font-normal opacity-70"> min</span>
        </div>
        <div className="text-xs opacity-60 leading-relaxed">{timeWin.explanation}</div>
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
          {timeWin.reclaimedMinutes}
          <span className="text-base font-normal opacity-70"> min</span>
        </div>
        <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: theme.border }}>
          <div
            className="h-full rounded-full"
            style={{
              width: `${(timeWin.reclaimedMinutes / timeWin.dailyReclaim) * 100}%`,
              backgroundColor: theme.accent,
              transition: 'width 2s ease',
            }}
          />
        </div>
        <div className="text-xs opacity-50 mt-1">of {timeWin.dailyReclaim} minutes</div>
      </div>

      {/* Creative Overflow Vault */}
      <div
        className="rounded-xl p-4 relative overflow-hidden"
        style={{
          backgroundColor: theme.cardBg,
          border: `1px solid ${timeWin.vaultUnlocked ? theme.accent : theme.border}`,
          boxShadow: timeWin.vaultUnlocked ? `0 0 12px ${theme.accent}30` : 'none',
        }}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs font-bold uppercase tracking-wider opacity-60">
            Creative Overflow Vault
          </div>
          <span
            className="text-xs px-1.5 py-0.5 rounded-full font-medium"
            style={{
              backgroundColor: timeWin.vaultUnlocked ? `${theme.accent}25` : `${theme.border}`,
              color: timeWin.vaultUnlocked ? theme.accent : theme.text,
            }}
          >
            {timeWin.vaultUnlocked ? '🔓 UNLOCKED' : '🔒 LOCKED'}
          </span>
        </div>

        {/* Vault progress */}
        <div className="flex justify-between text-xs opacity-50 mb-1">
          <span>Vault Progress</span>
          <span>{timeWin.vaultProgress} / {timeWin.vaultThreshold} AM</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden mb-2" style={{ backgroundColor: theme.border }}>
          <div
            className="h-full rounded-full"
            style={{
              width: `${(timeWin.vaultProgress / timeWin.vaultThreshold) * 100}%`,
              backgroundColor: timeWin.vaultUnlocked ? theme.accent : '#fbbf24',
              transition: 'width 2s ease',
            }}
          />
        </div>

        {!timeWin.vaultUnlocked && (
          <div className="text-xs opacity-40 leading-relaxed">
            Reclaim {timeWin.vaultThreshold} AM (1 full AH) to unlock your Personal Development workspace.
          </div>
        )}

        {timeWin.vaultUnlocked && (
          <button
            onClick={timeWin.toggleVaultWorkspace}
            className="w-full mt-2 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
            style={{
              backgroundColor: `${theme.accent}15`,
              color: theme.accent,
              border: `1px solid ${theme.accent}40`,
            }}
          >
            {timeWin.vaultWorkspaceOpen ? 'Close Workspace' : 'Open Development Workspace'}
          </button>
        )}

        {timeWin.vaultUnlocked && timeWin.vaultWorkspaceOpen && (
          <VaultWorkspace theme={theme} />
        )}
      </div>

      {/* Life Extension Projection */}
      <div
        className="rounded-xl p-4"
        style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
      >
        <div className="text-xs font-bold uppercase tracking-wider opacity-60 mb-2">
          Life Extension Projection
        </div>
        <div className="text-center mb-2">
          <div className="text-3xl font-bold" style={{ color: theme.accent }}>
            {timeWin.lifeExtensionWeeks}
            <span className="text-sm font-normal opacity-70"> weeks/year</span>
          </div>
          <div className="text-xs opacity-50 mt-1">
            {timeWin.lifeExtensionHours} hours of active life reclaimed annually
          </div>
        </div>
        <div className="text-xs opacity-40 leading-relaxed">
          {timeWin.lifeExtensionExplanation}
        </div>
      </div>

      <div
        className="rounded-xl p-4"
        style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
      >
        <div className="text-xs font-bold uppercase tracking-wider opacity-60 mb-2">
          {pricingLabels?.title ?? 'V-CODE Assistant Tiers'}
        </div>
        <div className="space-y-2 text-xs">
          <TierRow title={pricingLabels?.core ?? 'Core (Free)'} desc="20-AH clock, task pillars, standard biorhythm curves" theme={theme} />
          <TierRow title={pricingLabels?.pro ?? 'Pro (Performance)'} desc="Medical dosage engine, athletic burn tracker, creative vault access" theme={theme} />
          <TierRow title={pricingLabels?.elite ?? 'Elite (Human AI)'} desc="AI strategist that shifts tasks based on hormone windows and Time Win" theme={theme} />
        </div>
        <div className="text-xs mt-3 opacity-70" style={{ color: theme.accent }}>
          {pricingLabels?.tagline ?? 'Own your reclaimed 4.35 weeks.'}
        </div>
      </div>

      {/* Weekly stat */}
      <div
        className="rounded-xl p-4"
        style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
      >
        <div className="text-xs opacity-60 mb-2">Across a 5-day week</div>
        <div className="text-2xl font-bold" style={{ color: theme.accent }}>
          {timeWin.weeklyReclaim} min
        </div>
        <div className="text-xs opacity-60">
          Nearly {timeWin.weeklyHours.toFixed(0)} standard hours returned to you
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

function TierRow({ title, desc, theme }: { title: string; desc: string; theme: ThemeTokens }) {
  return (
    <div className="rounded-lg p-2" style={{ backgroundColor: `${theme.border}66` }}>
      <div className="font-semibold" style={{ color: theme.accent }}>{title}</div>
      <div className="opacity-70">{desc}</div>
    </div>
  )
}

/** Hidden workspace unlocked after 50 AM reclaimed */
function VaultWorkspace({ theme }: { theme: ThemeTokens }) {
  const [notes, setNotes] = useState('')

  const PROMPTS = [
    'What skill would you develop if time were unlimited?',
    'Name one book that changed your perspective.',
    'Describe your ideal morning routine.',
    'What fear is holding you back from growth?',
    'Write down one thing you learned today.',
  ]

  const [promptIdx] = useState(() => Math.floor(Math.random() * PROMPTS.length))

  return (
    <div
      className="mt-3 rounded-lg p-3 space-y-2"
      style={{
        backgroundColor: `${theme.accent}08`,
        border: `1px dashed ${theme.accent}40`,
      }}
    >
      <div className="text-xs font-bold opacity-70" style={{ color: theme.accent }}>
        Personal Development Space
      </div>
      <div className="text-xs italic opacity-50" style={{ color: theme.text }}>
        {PROMPTS[promptIdx]}
      </div>
      <textarea
        className="w-full text-xs p-2 rounded outline-none resize-none"
        rows={3}
        placeholder="Reflect here..."
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        style={{
          backgroundColor: theme.bg,
          color: theme.text,
          border: `1px solid ${theme.border}`,
        }}
      />
      <div className="text-xs opacity-30 text-right" style={{ color: theme.text }}>
        This space vanishes when you navigate away. Be present.
      </div>
    </div>
  )
}
