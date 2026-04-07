import { useState } from 'react'
import type { ThemeTokens } from '@/hooks/useVClock'
import type { Chronotype } from '@/hooks/useBioSync'

interface BioSyncPanelProps {
  chronotype: Chronotype
  shiftDescription: string
  cycleOffsetAH: number
  liveSyncEnabled: boolean
  currentBPM: number
  currentHRV: number
  glowIntensity: number
  pulseIntervalMs: number
  adjustedAltHour: number
  setChronotype: (ct: Chronotype) => void
  toggleLiveSync: () => void
  theme: ThemeTokens
}

const CHRONOTYPES: { key: Chronotype; icon: string; label: string }[] = [
  { key: 'morning-lark', icon: '🌅', label: 'Morning Lark' },
  { key: 'neutral', icon: '⚖️', label: 'Neutral' },
  { key: 'night-owl', icon: '🦉', label: 'Night Owl' },
]

export function BioSyncPanel({
  chronotype,
  shiftDescription,
  cycleOffsetAH,
  liveSyncEnabled,
  currentBPM,
  currentHRV,
  glowIntensity,
  pulseIntervalMs,
  adjustedAltHour,
  setChronotype,
  toggleLiveSync,
  theme,
}: BioSyncPanelProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="flex flex-col gap-3">
      {/* Bio-Sync Header */}
      <button
        className="flex items-center justify-between w-full text-left"
        onClick={() => setExpanded(!expanded)}
      >
        <h3 className="text-xs font-bold tracking-widest uppercase opacity-70" style={{ color: theme.text }}>
          Bio-Sync Module
        </h3>
        <span className="text-xs opacity-40" style={{ color: theme.text }}>
          {expanded ? '▲' : '▼'}
        </span>
      </button>

      {/* Live Sync Status */}
      <div
        className="rounded-lg p-3"
        style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium opacity-70" style={{ color: theme.text }}>
            Live Sync
          </span>
          <button
            onClick={toggleLiveSync}
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{
              backgroundColor: liveSyncEnabled ? `${theme.accent}30` : `${theme.border}`,
              color: liveSyncEnabled ? theme.accent : theme.text,
              border: `1px solid ${liveSyncEnabled ? theme.accent : theme.border}`,
            }}
          >
            {liveSyncEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* BPM and HRV */}
        <div className="grid grid-cols-2 gap-2">
          <div className="text-center">
            <div
              className="text-xl font-bold font-mono"
              style={{
                color: theme.accent,
                textShadow: liveSyncEnabled
                  ? `0 0 ${Math.round(glowIntensity * 12)}px ${theme.accent}`
                  : 'none',
              }}
            >
              {currentBPM}
            </div>
            <div className="text-xs opacity-50" style={{ color: theme.text }}>BPM</div>
          </div>
          <div className="text-center">
            <div
              className="text-xl font-bold font-mono"
              style={{ color: '#818cf8' }}
            >
              {currentHRV}
            </div>
            <div className="text-xs opacity-50" style={{ color: theme.text }}>HRV ms</div>
          </div>
        </div>

        {/* Glow Intensity Bar */}
        <div className="mt-2">
          <div className="flex justify-between text-xs opacity-50 mb-1" style={{ color: theme.text }}>
            <span>Glow Intensity</span>
            <span>{Math.round(glowIntensity * 100)}%</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: theme.border }}>
            <div
              className="h-full rounded-full"
              style={{
                width: `${glowIntensity * 100}%`,
                backgroundColor: theme.accent,
                transition: 'width 0.5s ease',
                boxShadow: `0 0 ${Math.round(glowIntensity * 8)}px ${theme.accent}`,
              }}
            />
          </div>
        </div>

        <div className="text-xs opacity-40 mt-2 text-center" style={{ color: theme.text }}>
          Pulse: {pulseIntervalMs}ms
        </div>
      </div>

      {/* Expanded: Chronotype Selector */}
      {expanded && (
        <>
          <div
            className="rounded-lg p-3"
            style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
          >
            <div className="text-xs font-bold opacity-60 uppercase tracking-wider mb-2" style={{ color: theme.text }}>
              Chronotype Calibration
            </div>
            <div className="flex gap-2 mb-3">
              {CHRONOTYPES.map((ct) => (
                <button
                  key={ct.key}
                  onClick={() => setChronotype(ct.key)}
                  className="flex-1 text-center py-2 rounded-lg text-xs font-medium transition-all"
                  style={{
                    backgroundColor: chronotype === ct.key ? `${theme.accent}25` : 'transparent',
                    border: `1px solid ${chronotype === ct.key ? theme.accent : theme.border}`,
                    color: chronotype === ct.key ? theme.accent : theme.text,
                  }}
                >
                  <div className="text-base mb-0.5">{ct.icon}</div>
                  {ct.label}
                </button>
              ))}
            </div>

            <div className="text-xs opacity-60 leading-relaxed" style={{ color: theme.text }}>
              {shiftDescription}
            </div>

            {cycleOffsetAH !== 0 && (
              <div
                className="text-xs mt-2 px-2 py-1 rounded"
                style={{
                  backgroundColor: `${theme.accent}15`,
                  color: theme.accent,
                  border: `1px solid ${theme.accent}30`,
                }}
              >
                Offset: {cycleOffsetAH > 0 ? '+' : ''}{cycleOffsetAH} AH · Adjusted AH: {adjustedAltHour.toFixed(1)}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
