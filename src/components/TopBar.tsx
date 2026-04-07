import { Link } from '@tanstack/react-router'
import type { ThemeTokens } from '@/hooks/useVClock'
import type { Locale } from '@/i18n/types'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'

interface TopBarProps {
  altHour: number
  altMinute: number
  altSecond: number
  realTime: Date
  theme: ThemeTokens
  pulse: boolean
  /** Bio-Sync live data */
  bioSyncEnabled?: boolean
  currentBPM?: number
  glowIntensity?: number
  pulseIntervalMs?: number
  appTitle?: string
  appSubtitle?: string
  navLabels?: {
    dashboard: string
    support: string
    policy: string
  }
  locale: Locale
  setLocale: (locale: Locale) => void
  languageLabel: string
}

function pad(n: number, digits = 2) {
  return String(n).padStart(digits, '0')
}

export function TopBar({
  altHour,
  altMinute,
  altSecond,
  realTime,
  theme,
  pulse,
  bioSyncEnabled,
  currentBPM,
  glowIntensity = 0.5,
  pulseIntervalMs,
  appTitle = 'V-CODE',
  appSubtitle = 'The Alternative Human Operating System',
  navLabels,
  locale,
  setLocale,
  languageLabel,
}: TopBarProps) {
  const realTimeStr = realTime.toLocaleTimeString()

  return (
    <div
      className="flex items-center justify-between px-6 py-3 border-b"
      style={{
        borderColor: theme.border,
        backgroundColor: theme.cardBg,
      }}
    >
      {/* Left: App title */}
      <div>
        <span
          className="text-xs font-bold tracking-widest uppercase opacity-60"
          style={{ color: theme.text }}
        >
          {appTitle}
        </span>
        <p className="text-xs opacity-40" style={{ color: theme.text }}>
          {appSubtitle}
        </p>
      </div>

      {/* Center: V-CODE Clock */}
      <div className="flex flex-col items-center">
        <div
          className="font-mono text-3xl font-bold tracking-wider"
          style={{ color: theme.accent }}
        >
          {pad(altHour)}:{pad(altMinute)}:{pad(altSecond)}
        </div>
        <div className="text-xs opacity-50 mt-0.5" style={{ color: theme.text }}>
          AH : AM : AS &nbsp;·&nbsp; {realTimeStr}
        </div>
      </div>

      {/* Right: Heartbeat icon with Bio-Sync */}
      <div className="flex items-center gap-4">
        <nav className="hidden md:flex items-center gap-2 text-xs">
          <Link
            to="/"
            className="px-2 py-1 rounded"
            style={{ color: theme.text, border: `1px solid ${theme.border}` }}
          >
            {navLabels?.dashboard ?? 'Dashboard'}
          </Link>
          <Link
            to="/support"
            className="px-2 py-1 rounded"
            style={{ color: theme.text, border: `1px solid ${theme.border}` }}
          >
            {navLabels?.support ?? 'Support'}
          </Link>
          <Link
            to="/policy"
            className="px-2 py-1 rounded"
            style={{ color: theme.text, border: `1px solid ${theme.border}` }}
          >
            {navLabels?.policy ?? 'Policy'}
          </Link>
        </nav>

        <LanguageSwitcher
          locale={locale}
          onChange={setLocale}
          theme={theme}
          label={languageLabel}
        />

        <div className="flex flex-col items-center gap-1">
        <HeartbeatIcon
          pulse={pulse}
          color={theme.accent}
          bioSyncEnabled={bioSyncEnabled}
          glowIntensity={glowIntensity}
          pulseIntervalMs={pulseIntervalMs}
        />
        <span className="text-xs opacity-50" style={{ color: theme.text }}>
          {bioSyncEnabled && currentBPM
            ? `${currentBPM} BPM · Live`
            : '2,400 beats/AH'}
        </span>
      </div>
      </div>
    </div>
  )
}

function HeartbeatIcon({
  pulse,
  color,
  bioSyncEnabled,
  glowIntensity = 0.5,
  pulseIntervalMs,
}: {
  pulse: boolean
  color: string
  bioSyncEnabled?: boolean
  glowIntensity?: number
  pulseIntervalMs?: number
}) {
  // When Bio-Sync is enabled, glow intensity fluctuates with biometric state
  const glowRadius = bioSyncEnabled ? Math.round(glowIntensity * 16) : 6

  return (
    <svg
      width="48"
      height="24"
      viewBox="0 0 48 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={bioSyncEnabled ? 'bio-sync-pulse' : undefined}
      style={{
        '--glow-intensity': glowRadius,
        '--glow-color': color,
        '--pulse-duration': pulseIntervalMs ? `${pulseIntervalMs}ms` : '864ms',
        filter: bioSyncEnabled
          ? undefined  // CSS animation handles the glow
          : pulse
            ? `drop-shadow(0 0 6px ${color})`
            : 'none',
        transition: bioSyncEnabled ? undefined : 'filter 0.3s ease, transform 0.2s ease',
        transform: bioSyncEnabled ? undefined : pulse ? 'scale(1.12)' : 'scale(1)',
      } as React.CSSProperties}
    >
      <polyline
        points="0,12 8,12 12,3 16,21 20,6 24,12 28,12 32,4 36,20 40,12 48,12"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  )
}
