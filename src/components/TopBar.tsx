import type { ThemeTokens } from '@/hooks/useVClock'

interface TopBarProps {
  altHour: number
  altMinute: number
  altSecond: number
  realTime: Date
  theme: ThemeTokens
  pulse: boolean
}

function pad(n: number, digits = 2) {
  return String(n).padStart(digits, '0')
}

export function TopBar({ altHour, altMinute, altSecond, realTime, theme, pulse }: TopBarProps) {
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
          V-CODE
        </span>
        <p className="text-xs opacity-40" style={{ color: theme.text }}>
          The Alternative Human Operating System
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

      {/* Right: Heartbeat icon */}
      <div className="flex flex-col items-center gap-1">
        <HeartbeatIcon pulse={pulse} color={theme.accent} />
        <span className="text-xs opacity-50" style={{ color: theme.text }}>
          2,400 beats/AH
        </span>
      </div>
    </div>
  )
}

function HeartbeatIcon({ pulse, color }: { pulse: boolean; color: string }) {
  return (
    <svg
      width="48"
      height="24"
      viewBox="0 0 48 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        filter: pulse ? `drop-shadow(0 0 6px ${color})` : 'none',
        transition: 'filter 0.3s ease, transform 0.2s ease',
        transform: pulse ? 'scale(1.12)' : 'scale(1)',
      }}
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
