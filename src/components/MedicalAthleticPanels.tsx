import { useState } from 'react'
import type { ThemeTokens } from '@/hooks/useVClock'
import {
  convertDosageInterval,
  COMMON_INTERVALS,
} from '@/hooks/useMedicalAthletic'

interface MedicalDosagePanelProps {
  theme: ThemeTokens
}

export function MedicalDosagePanel({ theme }: MedicalDosagePanelProps) {
  const [hours, setHours] = useState(4)
  const [minutes, setMinutes] = useState(0)
  const [expanded, setExpanded] = useState(false)

  const conversion = convertDosageInterval(hours, minutes)

  return (
    <div
      className="rounded-xl p-4"
      style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
    >
      <button
        className="flex items-center justify-between w-full text-left mb-2"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="text-xs font-bold uppercase tracking-wider opacity-60" style={{ color: theme.text }}>
          Medical Dosage Engine
        </div>
        <span className="text-xs opacity-40" style={{ color: theme.text }}>
          {expanded ? '▲' : '▼'}
        </span>
      </button>

      {/* Quick Result */}
      <div className="mb-3">
        <div className="text-xs opacity-50 mb-1" style={{ color: theme.text }}>
          {hours}h {minutes}m standard =
        </div>
        <div className="text-2xl font-bold font-mono" style={{ color: theme.accent }}>
          {conversion.displayInterval}
        </div>
        <div className="text-xs opacity-40 mt-1" style={{ color: theme.text }}>
          ({conversion.totalAltSeconds.toLocaleString()} total AS)
        </div>
      </div>

      {expanded && (
        <>
          {/* Input Controls */}
          <div className="flex gap-2 mb-3">
            <div className="flex-1">
              <label className="text-xs opacity-50 block mb-1" style={{ color: theme.text }}>
                Hours
              </label>
              <input
                type="number"
                min={0}
                max={72}
                value={hours}
                onChange={(e) => setHours(Math.max(0, Number(e.target.value)))}
                className="w-full text-xs px-2 py-1.5 rounded outline-none font-mono"
                style={{ backgroundColor: theme.border, color: theme.text }}
              />
            </div>
            <div className="flex-1">
              <label className="text-xs opacity-50 block mb-1" style={{ color: theme.text }}>
                Minutes
              </label>
              <input
                type="number"
                min={0}
                max={59}
                value={minutes}
                onChange={(e) => setMinutes(Math.max(0, Math.min(59, Number(e.target.value))))}
                className="w-full text-xs px-2 py-1.5 rounded outline-none font-mono"
                style={{ backgroundColor: theme.border, color: theme.text }}
              />
            </div>
          </div>

          {/* Common Presets */}
          <div className="text-xs opacity-50 mb-1" style={{ color: theme.text }}>
            Common Intervals
          </div>
          <div className="flex flex-wrap gap-1 mb-3">
            {COMMON_INTERVALS.map((preset) => (
              <button
                key={preset.label}
                onClick={() => {
                  setHours(preset.hours)
                  setMinutes(preset.minutes)
                }}
                className="text-xs px-2 py-1 rounded transition-colors"
                style={{
                  backgroundColor:
                    hours === preset.hours && minutes === preset.minutes
                      ? `${theme.accent}25`
                      : theme.border,
                  color:
                    hours === preset.hours && minutes === preset.minutes
                      ? theme.accent
                      : theme.text,
                  border: `1px solid ${
                    hours === preset.hours && minutes === preset.minutes
                      ? theme.accent
                      : 'transparent'
                  }`,
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Conversion Breakdown */}
          <div
            className="rounded-lg p-2 space-y-1"
            style={{ backgroundColor: `${theme.border}80` }}
          >
            <div className="text-xs opacity-50" style={{ color: theme.text }}>
              Conversion Breakdown
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-lg font-bold font-mono" style={{ color: theme.accent }}>
                  {conversion.altHours}
                </div>
                <div className="text-xs opacity-40" style={{ color: theme.text }}>AH</div>
              </div>
              <div>
                <div className="text-lg font-bold font-mono" style={{ color: theme.accent }}>
                  {conversion.altMinutes}
                </div>
                <div className="text-xs opacity-40" style={{ color: theme.text }}>AM</div>
              </div>
              <div>
                <div className="text-lg font-bold font-mono" style={{ color: theme.accent }}>
                  {conversion.altSeconds}
                </div>
                <div className="text-xs opacity-40" style={{ color: theme.text }}>AS</div>
              </div>
            </div>
            <div className="text-xs opacity-40 text-center pt-1" style={{ color: theme.text }}>
              1 AS = 0.864 real seconds
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// ──────────────────────────────────────────────────────────────────────────────
// Athletic Burn Tracker Component
// ──────────────────────────────────────────────────────────────────────────────

interface AthleticBurnPanelProps {
  inPeakWindow: boolean
  caloriesBurned: number
  burnRatePerAM: number
  intensity: 'low' | 'moderate' | 'high'
  peakProgress: number
  remainingAM: number
  isTracking: boolean
  setIntensity: (i: 'low' | 'moderate' | 'high') => void
  startTracking: () => void
  stopTracking: () => void
  theme: ThemeTokens
}

const INTENSITY_CONFIG = {
  low: { label: 'Low', icon: '🚶', color: '#34d399' },
  moderate: { label: 'Moderate', icon: '🏃', color: '#fb923c' },
  high: { label: 'High', icon: '⚡', color: '#ef4444' },
}

export function AthleticBurnPanel({
  inPeakWindow,
  caloriesBurned,
  burnRatePerAM,
  intensity,
  peakProgress,
  remainingAM,
  isTracking,
  setIntensity,
  startTracking,
  stopTracking,
  theme,
}: AthleticBurnPanelProps) {
  return (
    <div
      className="rounded-xl p-4"
      style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs font-bold uppercase tracking-wider opacity-60" style={{ color: theme.text }}>
          Athletic Burn Tracker
        </div>
        <span
          className="text-xs px-1.5 py-0.5 rounded-full font-medium"
          style={{
            backgroundColor: inPeakWindow ? 'rgba(52,211,153,0.15)' : 'rgba(239,68,68,0.15)',
            color: inPeakWindow ? '#34d399' : '#fca5a5',
          }}
        >
          {inPeakWindow ? 'PEAK WINDOW' : 'OFF-PEAK'}
        </span>
      </div>

      {/* Peak Window Progress */}
      {inPeakWindow && (
        <div className="mb-3">
          <div className="flex justify-between text-xs opacity-50 mb-1" style={{ color: theme.text }}>
            <span>Peak Progress (AH 12.5-16)</span>
            <span>{remainingAM} AM left</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: theme.border }}>
            <div
              className="h-full rounded-full"
              style={{
                width: `${peakProgress * 100}%`,
                backgroundColor: '#34d399',
                transition: 'width 1s ease',
              }}
            />
          </div>
        </div>
      )}

      {/* Calorie Counter */}
      <div className="text-center mb-3">
        <div
          className="text-3xl font-bold font-mono"
          style={{
            color: theme.accent,
            textShadow: isTracking ? `0 0 8px ${theme.accent}` : 'none',
          }}
        >
          {caloriesBurned}
          <span className="text-sm font-normal opacity-70"> cal</span>
        </div>
        <div className="text-xs opacity-40" style={{ color: theme.text }}>
          {burnRatePerAM} cal/AM at {INTENSITY_CONFIG[intensity].label} intensity
        </div>
      </div>

      {/* Intensity Selector */}
      <div className="flex gap-1 mb-3">
        {(Object.entries(INTENSITY_CONFIG) as [string, typeof INTENSITY_CONFIG.low][]).map(
          ([key, config]) => (
            <button
              key={key}
              onClick={() => setIntensity(key as 'low' | 'moderate' | 'high')}
              className="flex-1 text-center py-1.5 rounded text-xs font-medium transition-all"
              style={{
                backgroundColor: intensity === key ? `${config.color}25` : 'transparent',
                border: `1px solid ${intensity === key ? config.color : theme.border}`,
                color: intensity === key ? config.color : theme.text,
              }}
            >
              {config.icon} {config.label}
            </button>
          ),
        )}
      </div>

      {/* Start/Stop Button */}
      <button
        onClick={isTracking ? stopTracking : startTracking}
        disabled={!inPeakWindow && !isTracking}
        className="w-full py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
        style={{
          backgroundColor: isTracking ? 'rgba(239,68,68,0.2)' : `${theme.accent}20`,
          color: isTracking ? '#fca5a5' : theme.accent,
          border: `1px solid ${isTracking ? 'rgba(239,68,68,0.4)' : `${theme.accent}40`}`,
          opacity: !inPeakWindow && !isTracking ? 0.4 : 1,
          cursor: !inPeakWindow && !isTracking ? 'not-allowed' : 'pointer',
        }}
      >
        {isTracking ? 'Stop Tracking' : inPeakWindow ? 'Start 864ms Burn Timer' : 'Await Peak Window'}
      </button>

      {!inPeakWindow && (
        <div className="text-xs opacity-40 text-center mt-2" style={{ color: theme.text }}>
          Rational Energy mode activates during AH 12.5–16
        </div>
      )}
    </div>
  )
}
