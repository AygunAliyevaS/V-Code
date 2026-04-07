import { useState } from 'react'
import type { ThemeTokens } from '@/hooks/useVClock'
import type { Task, Pillar } from '@/hooks/useTaskPillars'

interface TaskBoardProps {
  getByPillar: (p: Pillar) => Task[]
  addTask: (title: string, pillar: Pillar, estimatedAM: number) => void
  toggleTask: (id: string) => void
  deleteTask: (id: string) => void
  theme: ThemeTokens
  /** Whether the cardiac warning zone is active (AH 0-7) */
  cardiacWarning?: boolean
}

const PILLARS: {
  key: Pillar
  label: string
  icon: string
  desc: string
  accent: string
  badgeBg: string
  badgeText: string
}[] = [
  {
    key: 'personal',
    label: 'Personal / Family',
    icon: '🏠',
    desc: 'Core Motivation',
    accent: '#fb7185',
    badgeBg: 'rgba(251,113,133,0.15)',
    badgeText: '#fb7185',
  },
  {
    key: 'business',
    label: 'Business / Career',
    icon: '💼',
    desc: 'Vehicle for Goals',
    accent: '#60a5fa',
    badgeBg: 'rgba(96,165,250,0.15)',
    badgeText: '#60a5fa',
  },
  {
    key: 'development',
    label: 'Personal Development',
    icon: '🌱',
    desc: 'Internal Growth',
    accent: '#34d399',
    badgeBg: 'rgba(52,211,153,0.15)',
    badgeText: '#34d399',
  },
]

export function TaskBoard({ getByPillar, addTask, toggleTask, deleteTask, theme, cardiacWarning }: TaskBoardProps) {
  return (
    <div className="flex flex-col gap-3 h-full overflow-hidden">
      <h2 className="text-xs font-bold tracking-widest uppercase opacity-70 px-1" style={{ color: theme.text }}>
        Strategic Task Pillars
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1 overflow-y-auto">
        {PILLARS.map((pillar) => (
          <PillarColumn
            key={pillar.key}
            pillar={pillar}
            tasks={getByPillar(pillar.key)}
            addTask={addTask}
            toggleTask={toggleTask}
            deleteTask={deleteTask}
            theme={theme}
            cardiacWarning={cardiacWarning && pillar.key === 'business'}
          />
        ))}
      </div>
    </div>
  )
}

function PillarColumn({
  pillar,
  tasks,
  addTask,
  toggleTask,
  deleteTask,
  theme,
  cardiacWarning,
}: {
  pillar: (typeof PILLARS)[number]
  tasks: Task[]
  addTask: (title: string, pillar: Pillar, estimatedAM: number) => void
  toggleTask: (id: string) => void
  deleteTask: (id: string) => void
  theme: ThemeTokens
  cardiacWarning?: boolean
}) {
  const [newTitle, setNewTitle] = useState('')
  const [newAM, setNewAM] = useState(15)
  const [adding, setAdding] = useState(false)
  const [strainWarningDismissed, setStrainWarningDismissed] = useState(false)

  const STRESS_KEYWORDS = ['urgent', 'deadline', 'asap', 'emergency', 'critical', 'rush', 'pressure', 'overtime', 'crunch']

  const handleAdd = () => {
    if (!newTitle.trim()) return
    // Cardiac warning: check for high-stress tasks in Business pillar during AH 0-7
    if (cardiacWarning && !strainWarningDismissed) {
      const lower = newTitle.toLowerCase()
      const isHighStress = STRESS_KEYWORDS.some((kw) => lower.includes(kw)) || newAM >= 30
      if (isHighStress) {
        setStrainWarningDismissed(false)
        // Show warning but still allow adding after acknowledgment
        const proceed = confirm(
          '⚠️ Heart Strain Warning\n\nYou are adding a high-stress task during the Cardiac Risk Zone (AH 0-7).\n\nElevated physiological stress on the heart is documented during these hours. Consider deferring high-intensity work.\n\nProceed anyway?'
        )
        if (!proceed) return
      }
    }
    addTask(newTitle.trim(), pillar.key, newAM)
    setNewTitle('')
    setNewAM(15)
    setAdding(false)
    setStrainWarningDismissed(false)
  }

  return (
    <div
      className="rounded-xl p-3 flex flex-col gap-2 min-h-0"
      style={{
        backgroundColor: theme.cardBg,
        border: `1px solid ${theme.border}`,
      }}
    >
      {/* Pillar header */}
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg">{pillar.icon}</span>
        <div>
          <div className="text-sm font-semibold" style={{ color: pillar.accent }}>
            {pillar.label}
          </div>
          <div className="text-xs opacity-50" style={{ color: theme.text }}>
            {pillar.desc}
          </div>
        </div>
      </div>

      {/* Cardiac Rest Constraint Warning */}
      {cardiacWarning && (
        <div
          className="text-xs p-2 rounded-lg mb-1"
          style={{
            backgroundColor: 'rgba(239,68,68,0.12)',
            color: '#fca5a5',
            border: '1px solid rgba(239,68,68,0.25)',
          }}
        >
          ⚠️ <strong>Rest Constraint Active</strong> — Cardiac Risk Zone (AH 0-7). High-stress tasks will trigger a Heart Strain Warning.
        </div>
      )}

      {/* Tasks */}
      <div className="flex flex-col gap-2 flex-1 overflow-y-auto">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            pillar={pillar}
            toggleTask={toggleTask}
            deleteTask={deleteTask}
            theme={theme}
          />
        ))}
      </div>

      {/* Add task form */}
      {adding ? (
        <div className="space-y-2 mt-2">
          <input
            className="w-full text-xs px-2 py-1.5 rounded outline-none"
            style={{
              backgroundColor: theme.border,
              color: theme.text,
              border: `1px solid ${pillar.accent}`,
            }}
            placeholder="Task title..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            autoFocus
          />
          <div className="flex gap-2 items-center">
            <input
              type="number"
              min={1}
              max={50}
              className="w-16 text-xs px-2 py-1.5 rounded outline-none"
              style={{ backgroundColor: theme.border, color: theme.text }}
              value={newAM}
              onChange={(e) => setNewAM(Number(e.target.value))}
              title="Estimated Alternative Minutes"
            />
            <span className="text-xs opacity-50" style={{ color: theme.text }}>AM</span>
            <button
              className="text-xs px-2 py-1 rounded font-medium ml-auto"
              style={{ backgroundColor: pillar.accent, color: '#000' }}
              onClick={handleAdd}
            >
              Add
            </button>
            <button
              className="text-xs px-2 py-1 rounded opacity-60"
              style={{ color: theme.text }}
              onClick={() => setAdding(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          className="text-xs mt-2 opacity-60 hover:opacity-100 transition-opacity text-left"
          style={{ color: pillar.accent }}
          onClick={() => setAdding(true)}
        >
          + Add task
        </button>
      )}
    </div>
  )
}

function TaskCard({
  task,
  pillar,
  toggleTask,
  deleteTask,
  theme,
}: {
  task: Task
  pillar: (typeof PILLARS)[number]
  toggleTask: (id: string) => void
  deleteTask: (id: string) => void
  theme: ThemeTokens
}) {
  return (
    <div
      className="rounded-lg p-2 space-y-1"
      style={{
        backgroundColor: task.completed ? `${theme.border}88` : theme.bg,
        border: `1px solid ${task.completed ? theme.border : pillar.accent}44`,
        opacity: task.completed ? 0.6 : 1,
        transition: 'all 0.3s ease',
      }}
    >
      <div className="flex items-start gap-2">
        <button
          onClick={() => toggleTask(task.id)}
          className="mt-0.5 flex-shrink-0 w-4 h-4 rounded border flex items-center justify-center"
          style={{
            borderColor: pillar.accent,
            backgroundColor: task.completed ? pillar.accent : 'transparent',
          }}
        >
          {task.completed && (
            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
              <path d="M1 4L4 7L9 1" stroke="#000" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          )}
        </button>
        <div className="flex-1 min-w-0">
          <div
            className="text-xs font-medium leading-snug"
            style={{
              color: theme.text,
              textDecoration: task.completed ? 'line-through' : 'none',
            }}
          >
            {task.title}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span
              className="text-xs px-1.5 py-0.5 rounded-full"
              style={{ backgroundColor: pillar.badgeBg, color: pillar.badgeText }}
            >
              {task.estimatedAM} AM
            </span>
          </div>
        </div>
        <button
          onClick={() => deleteTask(task.id)}
          className="text-xs opacity-30 hover:opacity-70 flex-shrink-0"
          style={{ color: theme.text }}
        >
          ×
        </button>
      </div>
      {task.warning && (
        <div
          className="text-xs p-1.5 rounded"
          style={{
            backgroundColor: 'rgba(251,191,36,0.1)',
            color: '#fbbf24',
            border: '1px solid rgba(251,191,36,0.2)',
          }}
        >
          ⚠ {task.warning}
        </div>
      )}
    </div>
  )
}
