import { useState, useCallback } from 'react'

export type Pillar = 'personal' | 'business' | 'development'

export interface Task {
  id: string
  title: string
  pillar: Pillar
  estimatedAM: number
  completed: boolean
  warning?: string
}

const DEVELOPMENT_KEYWORDS = [
  'productivity',
  'kpi',
  'output',
  'deliverable',
  'deadline',
  'metric',
  'performance',
  'target',
  'quota',
]

function validateDevelopmentTask(title: string): string | undefined {
  const lower = title.toLowerCase()
  const found = DEVELOPMENT_KEYWORDS.find((kw) => lower.includes(kw))
  if (found) {
    return `This pillar is for building the self, not for performance metrics. Consider moving this to Business/Career.`
  }
  return undefined
}

const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Call a family member',
    pillar: 'personal',
    estimatedAM: 10,
    completed: false,
  },
  {
    id: '2',
    title: 'Review Q2 strategy',
    pillar: 'business',
    estimatedAM: 25,
    completed: false,
  },
  {
    id: '3',
    title: 'Read 20 pages of a philosophy book',
    pillar: 'development',
    estimatedAM: 15,
    completed: false,
  },
]

export function useTaskPillars() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS)

  const addTask = useCallback(
    (title: string, pillar: Pillar, estimatedAM: number) => {
      const warning =
        pillar === 'development' ? validateDevelopmentTask(title) : undefined
      const task: Task = {
        id: Date.now().toString(),
        title,
        pillar,
        estimatedAM,
        completed: false,
        warning,
      }
      setTasks((prev) => [...prev, task])
    },
    [],
  )

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    )
  }, [])

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const getByPillar = useCallback(
    (pillar: Pillar) => tasks.filter((t) => t.pillar === pillar),
    [tasks],
  )

  return { tasks, addTask, toggleTask, deleteTask, getByPillar }
}
