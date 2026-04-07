import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useVClock } from '@/hooks/useVClock'
import { useBiorhythm } from '@/hooks/useBiorhythm'
import { useTaskPillars } from '@/hooks/useTaskPillars'
import { useTimeWin } from '@/hooks/useTimeWin'
import { usePhilosophicalPrompt } from '@/hooks/usePhilosophicalPrompt'
import { TopBar } from '@/components/TopBar'
import { BiorhythmPanel } from '@/components/BiorhythmPanel'
import { TaskBoard } from '@/components/TaskBoard'
import { TimeWinPanel } from '@/components/TimeWinPanel'
import { PhilosophicalOverlay } from '@/components/PhilosophicalOverlay'

export const Route = createFileRoute('/')({
  component: VCodeDashboard,
})

function VCodeDashboard() {
  const clock = useVClock()
  const biorhythm = useBiorhythm(clock.altHour)
  const tasks = useTaskPillars()
  const timeWin = useTimeWin()
  const philosophical = usePhilosophicalPrompt()
  const [pulse, setPulse] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Pulse every 864ms in sync with alt second
  useEffect(() => {
    const interval = setInterval(() => {
      setPulse(true)
      setTimeout(() => setPulse(false), 200)
    }, 864)
    return () => clearInterval(interval)
  }, [])

  const { themeTokens: theme } = clock

  // Apply mellow mode animation adjustments
  const animationStyle =
    biorhythm.uiMode === 'mellow'
      ? { animationDuration: '2s', transition: 'all 2s ease' }
      : {}

  if (!mounted) return null

  return (
    <div
      className="flex flex-col"
      style={{
        height: '100dvh',
        backgroundColor: theme.bg,
        color: theme.text,
        transition: 'background-color 1s ease, color 1s ease',
        ...animationStyle,
      }}
    >
      {/* Top Bar */}
      <TopBar
        altHour={clock.altHour}
        altMinute={clock.altMinute}
        altSecond={clock.altSecond}
        realTime={clock.realTime}
        theme={theme}
        pulse={pulse}
      />

      {/* Main Content */}
      <div className="flex flex-1 min-h-0">
        {/* Left Sidebar — Biorhythm Panel */}
        <div
          className="w-72 flex-shrink-0 border-r overflow-y-auto hidden lg:block"
          style={{ borderColor: theme.border }}
        >
          <BiorhythmPanel
            altHour={clock.altHour}
            biorhythm={biorhythm}
            theme={theme}
          />
        </div>

        {/* Center — Task Board */}
        <div className="flex-1 min-w-0 p-4 overflow-hidden">
          {/* Mode banner */}
          {biorhythm.uiMode !== 'normal' && (
            <ModeBanner uiMode={biorhythm.uiMode} theme={theme} />
          )}
          <TaskBoard
            getByPillar={tasks.getByPillar}
            addTask={tasks.addTask}
            toggleTask={tasks.toggleTask}
            deleteTask={tasks.deleteTask}
            theme={theme}
          />
        </div>

        {/* Right Sidebar — Time Win */}
        <div
          className="w-64 flex-shrink-0 border-l overflow-y-auto hidden xl:block"
          style={{ borderColor: theme.border }}
        >
          <TimeWinPanel
            reclaimedMinutes={timeWin.reclaimedMinutes}
            dailyReclaim={timeWin.dailyReclaim}
            weeklyReclaim={timeWin.weeklyReclaim}
            weeklyHours={timeWin.weeklyHours}
            explanation={timeWin.explanation}
            altHour={clock.altHour}
            biorhythm={biorhythm}
            theme={theme}
          />
        </div>
      </div>

      {/* Bottom bar — subtle philosophical prompt */}
      <BottomBar theme={theme} altHour={clock.altHour} altMinute={clock.altMinute} />

      {/* Philosophical interstitial overlay */}
      <PhilosophicalOverlay
        visible={philosophical.visible}
        primaryMessage={philosophical.primaryMessage}
        secondaryMessage={philosophical.secondaryMessage}
        dismiss={philosophical.dismiss}
      />
    </div>
  )
}

function ModeBanner({
  uiMode,
  theme,
}: {
  uiMode: string
  theme: ReturnType<typeof useVClock>['themeTokens']
}) {
  const config = {
    sharp: {
      label: '⚡ Sharp Mode Active',
      desc: 'Peak performance zone. Prioritize deep work.',
      color: theme.accent,
    },
    mellow: {
      label: '🌅 Mellow Tempo',
      desc: 'Brain entering decline. Reduce cognitive load.',
      color: '#fde047',
    },
    rest: {
      label: '🌙 Rest Mode',
      desc: 'Melatonin elevated. Minimize stimulation.',
      color: '#818cf8',
    },
  }[uiMode as 'sharp' | 'mellow' | 'rest']

  if (!config) return null

  return (
    <div
      className="rounded-lg px-3 py-2 mb-3 flex items-center gap-2"
      style={{
        backgroundColor: `${config.color}18`,
        border: `1px solid ${config.color}40`,
      }}
    >
      <span className="text-sm font-semibold" style={{ color: config.color }}>
        {config.label}
      </span>
      <span className="text-xs opacity-60" style={{ color: theme.text }}>
        · {config.desc}
      </span>
    </div>
  )
}

function BottomBar({
  theme,
  altHour,
  altMinute,
}: {
  theme: ReturnType<typeof useVClock>['themeTokens']
  altHour: number
  altMinute: number
}) {
  const QUOTES = [
    'Your attention is the most valuable resource you possess.',
    'Rest is not a reward — it is a biological requirement.',
    'Are your tasks aligned with your Three Pillars?',
    'The quality of your presence determines the quality of your output.',
  ]
  const quote = QUOTES[(altHour * 5 + Math.floor(altMinute / 10)) % QUOTES.length]

  return (
    <div
      className="px-6 py-2 border-t flex items-center justify-between"
      style={{ borderColor: theme.border, backgroundColor: theme.cardBg }}
    >
      <span className="text-xs opacity-40 italic" style={{ color: theme.text }}>
        {quote}
      </span>
      <span className="text-xs opacity-30 font-mono" style={{ color: theme.accent }}>
        V-CODE · AH {String(altHour).padStart(2, '0')}
      </span>
    </div>
  )
}
