import type { ThemeTokens } from '@/hooks/useVClock'
import type { PersonalDataSet } from '@/hooks/usePersonalDataIntegration'

interface PersonalizationPanelProps {
  ahScale: number
  setAhScale: (value: number) => void
  resetScale: () => void
  altHourDurationMinutes: number
  altSecondDurationSec: number
  decimalRatio: {
    altSecondsPerMinute: number
    altMinutesPerHour: number
  }
  dataset: PersonalDataSet | null
  overrideEnabled: boolean
  setOverrideEnabled: (value: boolean) => void
  importError: string | null
  importFromJson: (raw: string) => void
  clearData: () => void
  sleepAverageHours: number | null
  activityAverageMinutes: number | null
  circadianOffsetAH: number
  theme: ThemeTokens
}

export function PersonalizationPanel({
  ahScale,
  setAhScale,
  resetScale,
  altHourDurationMinutes,
  altSecondDurationSec,
  decimalRatio,
  dataset,
  overrideEnabled,
  setOverrideEnabled,
  importError,
  importFromJson,
  clearData,
  sleepAverageHours,
  activityAverageMinutes,
  circadianOffsetAH,
  theme,
}: PersonalizationPanelProps) {
  return (
    <div className="rounded-lg p-3 space-y-3" style={{ backgroundColor: theme.cardBg, border: `1px solid ${theme.border}` }}>
      <div className="text-xs font-bold uppercase tracking-wider opacity-70" style={{ color: theme.text }}>
        V-CODE Customizer
      </div>

      <div>
        <div className="flex justify-between text-xs opacity-60 mb-1" style={{ color: theme.text }}>
          <span>AH Duration Tune</span>
          <span>{((ahScale - 1) * 100).toFixed(1)}%</span>
        </div>
        <input
          type="range"
          min={0.95}
          max={1.05}
          step={0.005}
          value={ahScale}
          onChange={(e) => setAhScale(Number(e.target.value))}
          className="w-full"
        />
        <div className="text-xs opacity-50 mt-1" style={{ color: theme.text }}>
          1 AH = {altHourDurationMinutes.toFixed(1)} real min · 1 AS = {altSecondDurationSec.toFixed(3)} sec
        </div>
        <div className="text-xs opacity-40" style={{ color: theme.text }}>
          Decimal ratio locked at {decimalRatio.altSecondsPerMinute} seconds / {decimalRatio.altMinutesPerHour} minutes.
        </div>
        <button
          onClick={resetScale}
          className="text-xs mt-2 px-2 py-1 rounded"
          style={{ color: theme.accent, border: `1px solid ${theme.accent}40`, backgroundColor: `${theme.accent}14` }}
        >
          Reset to baseline
        </button>
      </div>

      <div className="pt-2" style={{ borderTop: `1px solid ${theme.border}` }}>
        <div className="text-xs font-bold uppercase tracking-wider opacity-70 mb-2" style={{ color: theme.text }}>
          Personal Data Integration
        </div>

        <label className="text-xs block mb-2" style={{ color: theme.text }}>
          <span className="opacity-60">Import JSON (Google Calendar / Apple Health / Sleep Cycle export)</span>
          <input
            type="file"
            accept="application/json"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (!file) return
              void file.text().then(importFromJson)
            }}
            className="block mt-1 text-xs"
          />
        </label>

        {importError && (
          <div className="text-xs p-2 rounded" style={{ backgroundColor: 'rgba(239,68,68,0.14)', border: '1px solid rgba(239,68,68,0.3)', color: '#fecaca' }}>
            {importError}
          </div>
        )}

        {dataset && (
          <>
            <label className="flex items-center gap-2 text-xs mt-2" style={{ color: theme.text }}>
              <input
                type="checkbox"
                checked={overrideEnabled}
                onChange={(e) => setOverrideEnabled(e.target.checked)}
              />
              Override simulated biometrics with imported data
            </label>

            <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
              <Stat label="Source" value={dataset.source} theme={theme} />
              <Stat label="Records" value={`${dataset.sleepRecords.length + dataset.activityRecords.length}`} theme={theme} />
              <Stat label="Avg Sleep" value={sleepAverageHours == null ? 'n/a' : `${sleepAverageHours}h`} theme={theme} />
              <Stat label="Avg Activity" value={activityAverageMinutes == null ? 'n/a' : `${activityAverageMinutes} min`} theme={theme} />
            </div>

            <div className="text-xs mt-2 opacity-60" style={{ color: theme.text }}>
              Circadian adjustment: {circadianOffsetAH > 0 ? '+' : ''}{circadianOffsetAH} AH
            </div>

            <button
              onClick={clearData}
              className="text-xs mt-2 px-2 py-1 rounded"
              style={{ border: `1px solid ${theme.border}`, color: theme.text }}
            >
              Remove imported dataset
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function Stat({ label, value, theme }: { label: string; value: string; theme: ThemeTokens }) {
  return (
    <div className="rounded p-2" style={{ backgroundColor: `${theme.border}66` }}>
      <div className="opacity-50" style={{ color: theme.text }}>{label}</div>
      <div className="font-medium" style={{ color: theme.accent }}>{value}</div>
    </div>
  )
}
