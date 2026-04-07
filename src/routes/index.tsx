import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useVClock } from '@/hooks/useVClock'
import { useBiorhythm } from '@/hooks/useBiorhythm'
import { useBioSync } from '@/hooks/useBioSync'
import { useTaskPillars } from '@/hooks/useTaskPillars'
import { useTimeWin } from '@/hooks/useTimeWin'
import { usePhilosophicalPrompt } from '@/hooks/usePhilosophicalPrompt'
import { useAthleticBurn } from '@/hooks/useMedicalAthletic'
import { usePositionalCalendar } from '@/hooks/usePositionalCalendar'
import { useTranslation } from '@/hooks/useTranslation'
import { useVCodeCustomizer } from '@/hooks/useVCodeCustomizer'
import { usePersonalDataIntegration } from '@/hooks/usePersonalDataIntegration'
import { TopBar } from '@/components/TopBar'
import { BiorhythmPanel } from '@/components/BiorhythmPanel'
import { BioSyncPanel } from '@/components/BioSyncPanel'
import { TaskBoard } from '@/components/TaskBoard'
import { TimeWinPanel } from '@/components/TimeWinPanel'
import { PhilosophicalOverlay } from '@/components/PhilosophicalOverlay'
import { MedicalDosagePanel, AthleticBurnPanel } from '@/components/MedicalAthleticPanels'
import { PositionalCalendar } from '@/components/PositionalCalendar'
import { PersonalizationPanel } from '@/components/PersonalizationPanel'

export const Route = createFileRoute('/')({
  component: VCodeDashboard,
})

function VCodeDashboard() {
  const { locale, setLocale, t } = useTranslation()
  const customizer = useVCodeCustomizer()
  const personalData = usePersonalDataIntegration()

  const clock = useVClock({
    ahScale: customizer.ahScale,
    phaseOffsetAH: personalData.overrideEnabled ? personalData.circadianOffsetAH : 0,
  })
  const biorhythm = useBiorhythm(clock.altHour)
  const bioSync = useBioSync(clock.altHour, {
    enabled: personalData.overrideEnabled,
    restingBPM: personalData.derivedBPM,
    hrvMs: personalData.derivedHRV,
  })
  const tasks = useTaskPillars()
  const timeWin = useTimeWin()
  const philosophical = usePhilosophicalPrompt()
  const athleticBurn = useAthleticBurn(clock.altHour)
  const calendar = usePositionalCalendar()
  const [pulse, setPulse] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Pulse every 864ms in sync with alt second (or Bio-Sync interval)
  useEffect(() => {
    const interval = bioSync.liveSyncEnabled ? bioSync.pulseIntervalMs : 864
    const timer = setInterval(() => {
      setPulse(true)
      setTimeout(() => setPulse(false), 200)
      // Also tick the athletic burn tracker
      athleticBurn.tick()
    }, interval)
    return () => clearInterval(timer)
  }, [bioSync.liveSyncEnabled, bioSync.pulseIntervalMs])

  const { themeTokens: theme } = clock

  // Cardiac warning active during AH 0-7
  const isCardiacWarning = clock.altHour >= 0 && clock.altHour < 7

  // Hormonal atmosphere: compute breathing CSS variables from melatonin/cortisol
  const breatheDuration = biorhythm.uiMode === 'rest'
    ? 6  // Slow breathing during rest
    : biorhythm.uiMode === 'mellow'
      ? 5  // Moderate during mellow
      : biorhythm.uiMode === 'sharp'
        ? 3  // Quick during sharp
        : 4  // Normal
  const breatheMinAlpha = biorhythm.uiMode === 'sharp' ? 0.008 : 0.015
  const breatheMaxAlpha = biorhythm.uiMode === 'sharp' ? 0.02 : 0.04

  // Apply mellow mode animation adjustments
  const animationStyle =
    biorhythm.uiMode === 'mellow'
      ? { animationDuration: '2s', transition: 'all 2s ease' }
      : {}

  if (!mounted) return null

  return (
    <div
      className="flex flex-col hormonal-breathe"
      style={{
        height: '100dvh',
        backgroundColor: theme.bg,
        color: theme.text,
        transition: 'background-color 1s ease, color 1s ease',
        ...({
          '--breathe-duration': `${breatheDuration}s`,
          '--breathe-min-alpha': String(breatheMinAlpha),
          '--breathe-max-alpha': String(breatheMaxAlpha),
        } as Record<string, string>),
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
        bioSyncEnabled={bioSync.liveSyncEnabled}
        currentBPM={bioSync.currentBPM}
        glowIntensity={bioSync.glowIntensity}
        pulseIntervalMs={bioSync.pulseIntervalMs}
        appTitle={t.app.title}
        appSubtitle={t.app.subtitle}
        navLabels={t.nav}
        locale={locale}
        setLocale={setLocale}
        languageLabel={t.language.label}
      />

      {/* Main Content */}
      <div className="flex flex-1 min-h-0">
        {/* Left Sidebar — Biorhythm + Bio-Sync + Medical/Athletic */}
        <div
          className="w-72 flex-shrink-0 border-r overflow-y-auto hidden lg:block"
          style={{ borderColor: theme.border }}
        >
          <div className="flex flex-col gap-4 p-4">
            {/* Bio-Sync Module */}
            <BioSyncPanel
              chronotype={bioSync.chronotype}
              shiftDescription={bioSync.shiftDescription}
              cycleOffsetAH={bioSync.cycleOffsetAH}
              liveSyncEnabled={bioSync.liveSyncEnabled}
              currentBPM={bioSync.currentBPM}
              currentHRV={bioSync.currentHRV}
              glowIntensity={bioSync.glowIntensity}
              pulseIntervalMs={bioSync.pulseIntervalMs}
              adjustedAltHour={bioSync.adjustedAltHour}
              setChronotype={bioSync.setChronotype}
              toggleLiveSync={bioSync.toggleLiveSync}
              theme={theme}
            />

            {/* Biorhythm Panel (existing hormone charts) */}
            <BiorhythmPanel
              altHour={clock.altHour}
              biorhythm={biorhythm}
              theme={theme}
            />

            {/* Medical Dosage Engine */}
            <MedicalDosagePanel theme={theme} />

            {/* Athletic Burn Tracker */}
            <AthleticBurnPanel
              inPeakWindow={athleticBurn.inPeakWindow}
              caloriesBurned={athleticBurn.caloriesBurned}
              burnRatePerAM={athleticBurn.burnRatePerAM}
              intensity={athleticBurn.intensity}
              peakProgress={athleticBurn.peakProgress}
              remainingAM={athleticBurn.remainingAM}
              isTracking={athleticBurn.isTracking}
              setIntensity={athleticBurn.setIntensity}
              startTracking={athleticBurn.startTracking}
              stopTracking={athleticBurn.stopTracking}
              theme={theme}
            />

            <PersonalizationPanel
              ahScale={customizer.ahScale}
              setAhScale={customizer.setAhScale}
              resetScale={customizer.resetScale}
              altHourDurationMinutes={customizer.altHourDurationMinutes}
              altSecondDurationSec={customizer.altSecondDurationSec}
              decimalRatio={customizer.decimalRatio}
              dataset={personalData.dataset}
              overrideEnabled={personalData.overrideEnabled}
              setOverrideEnabled={personalData.setOverrideEnabled}
              importError={personalData.importError}
              importFromJson={personalData.importFromJson}
              clearData={personalData.clearData}
              sleepAverageHours={personalData.sleepAverageHours}
              activityAverageMinutes={personalData.activityAverageMinutes}
              circadianOffsetAH={personalData.circadianOffsetAH}
              theme={theme}
            />
          </div>
        </div>

        {/* Center — Task Board + Positional Calendar */}
        <div className="flex-1 min-w-0 p-4 overflow-y-auto">
          {/* Mode banner */}
          {biorhythm.uiMode !== 'normal' && (
            <ModeBanner uiMode={biorhythm.uiMode} theme={theme} />
          )}

          {/* Cardiac Warning Banner */}
          {isCardiacWarning && (
            <div
              className="rounded-lg px-3 py-2 mb-3 flex items-center gap-2 cardiac-pulse"
              style={{
                backgroundColor: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.3)',
              }}
            >
              <span className="text-sm font-semibold" style={{ color: '#fca5a5' }}>
                ⚠️ Cardiac Risk Zone Active
              </span>
              <span className="text-xs opacity-60" style={{ color: theme.text }}>
                · AH 0-7: Rest Constraint applied to Business/Career pillar
              </span>
            </div>
          )}

          <TaskBoard
            getByPillar={tasks.getByPillar}
            addTask={tasks.addTask}
            toggleTask={tasks.toggleTask}
            deleteTask={tasks.deleteTask}
            theme={theme}
            cardiacWarning={isCardiacWarning}
          />

          {/* Positional Calendar below tasks */}
          <div className="mt-4">
            <PositionalCalendar
              year={calendar.year}
              displayGroup={calendar.displayGroup}
              days={calendar.days}
              totalDays={calendar.totalDays}
              alignmentWindowCount={calendar.alignmentWindowCount}
              annualOptimizationHours={calendar.annualOptimizationHours}
              totalGroups={calendar.totalGroups}
              nextGroup={calendar.nextGroup}
              prevGroup={calendar.prevGroup}
              goToToday={calendar.goToToday}
              theme={theme}
              labels={t.calendar}
            />
          </div>
        </div>

        {/* Right Sidebar — Time Win */}
        <div
          className="w-64 flex-shrink-0 border-l overflow-y-auto hidden xl:block"
          style={{ borderColor: theme.border }}
        >
          <TimeWinPanel
            timeWin={timeWin}
            altHour={clock.altHour}
            biorhythm={biorhythm}
            theme={theme}
            pricingLabels={t.pricing}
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
