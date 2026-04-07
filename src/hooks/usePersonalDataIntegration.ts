import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'vcode-personal-data'

export interface ExternalSleepRecord {
  date: string
  sleepStartHour: number
  sleepEndHour: number
  durationHours: number
}

export interface ExternalActivityRecord {
  date: string
  steps: number
  activeMinutes: number
  restingHeartRate?: number
  hrvMs?: number
}

export interface PersonalDataSet {
  source: 'google-calendar' | 'apple-health' | 'sleep-cycle' | 'custom-json'
  importedAt: string
  sleepRecords: ExternalSleepRecord[]
  activityRecords: ExternalActivityRecord[]
}

interface StoredState {
  dataset: PersonalDataSet | null
  overrideEnabled: boolean
}

function clamp(min: number, value: number, max: number) {
  return Math.max(min, Math.min(value, max))
}

function parseSource(source: string): PersonalDataSet['source'] {
  if (source === 'google-calendar' || source === 'apple-health' || source === 'sleep-cycle') {
    return source
  }
  return 'custom-json'
}

function toFinite(value: unknown, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function normalizeDataset(payload: unknown): PersonalDataSet {
  const data = typeof payload === 'object' && payload ? (payload as Record<string, unknown>) : {}
  const sleepRecordsRaw = Array.isArray(data.sleepRecords) ? data.sleepRecords : []
  const activityRecordsRaw = Array.isArray(data.activityRecords) ? data.activityRecords : []

  const sleepRecords: ExternalSleepRecord[] = sleepRecordsRaw.map((item) => {
    const row = typeof item === 'object' && item ? (item as Record<string, unknown>) : {}
    return {
      date: String(row.date ?? new Date().toISOString().slice(0, 10)),
      sleepStartHour: clamp(0, toFinite(row.sleepStartHour, 23), 23.99),
      sleepEndHour: clamp(0, toFinite(row.sleepEndHour, 7), 23.99),
      durationHours: clamp(0, toFinite(row.durationHours, 8), 16),
    }
  })

  const activityRecords: ExternalActivityRecord[] = activityRecordsRaw.map((item) => {
    const row = typeof item === 'object' && item ? (item as Record<string, unknown>) : {}
    return {
      date: String(row.date ?? new Date().toISOString().slice(0, 10)),
      steps: clamp(0, Math.round(toFinite(row.steps, 7000)), 80000),
      activeMinutes: clamp(0, Math.round(toFinite(row.activeMinutes, 45)), 600),
      restingHeartRate: row.restingHeartRate == null ? undefined : clamp(35, toFinite(row.restingHeartRate, 65), 140),
      hrvMs: row.hrvMs == null ? undefined : clamp(10, toFinite(row.hrvMs, 55), 220),
    }
  })

  return {
    source: parseSource(String(data.source ?? 'custom-json')),
    importedAt: new Date().toISOString(),
    sleepRecords,
    activityRecords,
  }
}

function loadInitialState(): StoredState {
  if (typeof window === 'undefined') {
    return { dataset: null, overrideEnabled: false }
  }

  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (!stored) return { dataset: null, overrideEnabled: false }

  try {
    const parsed = JSON.parse(stored) as StoredState
    return {
      dataset: parsed.dataset ?? null,
      overrideEnabled: Boolean(parsed.overrideEnabled),
    }
  } catch {
    return { dataset: null, overrideEnabled: false }
  }
}

function computeCircadianOffsetAH(sleepRecords: ExternalSleepRecord[]) {
  if (sleepRecords.length === 0) return 0
  const avgStart = sleepRecords.reduce((acc, row) => acc + row.sleepStartHour, 0) / sleepRecords.length
  if (avgStart <= 21) return -1
  if (avgStart >= 0 && avgStart < 3) return 1
  return 0
}

export function usePersonalDataIntegration() {
  const [dataset, setDataset] = useState<PersonalDataSet | null>(() => loadInitialState().dataset)
  const [overrideEnabled, setOverrideEnabled] = useState<boolean>(() => loadInitialState().overrideEnabled)
  const [importError, setImportError] = useState<string | null>(null)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ dataset, overrideEnabled }))
  }, [dataset, overrideEnabled])

  const importFromJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw)
      const normalized = normalizeDataset(parsed)
      setDataset(normalized)
      setImportError(null)
      setOverrideEnabled(true)
    } catch {
      setImportError('Invalid JSON format. Expected sleepRecords and activityRecords arrays.')
    }
  }

  const clearData = () => {
    setDataset(null)
    setOverrideEnabled(false)
    setImportError(null)
  }

  const sleepAverageHours = useMemo(() => {
    if (!dataset || dataset.sleepRecords.length === 0) return null
    const total = dataset.sleepRecords.reduce((acc, row) => acc + row.durationHours, 0)
    return Number((total / dataset.sleepRecords.length).toFixed(1))
  }, [dataset])

  const activityAverageMinutes = useMemo(() => {
    if (!dataset || dataset.activityRecords.length === 0) return null
    const total = dataset.activityRecords.reduce((acc, row) => acc + row.activeMinutes, 0)
    return Math.round(total / dataset.activityRecords.length)
  }, [dataset])

  const derivedBPM = useMemo(() => {
    if (!dataset || dataset.activityRecords.length === 0) return null
    const withBpm = dataset.activityRecords.filter((row) => row.restingHeartRate != null)
    if (withBpm.length === 0) return null
    const total = withBpm.reduce((acc, row) => acc + (row.restingHeartRate ?? 0), 0)
    return Math.round(total / withBpm.length)
  }, [dataset])

  const derivedHRV = useMemo(() => {
    if (!dataset || dataset.activityRecords.length === 0) return null
    const withHrv = dataset.activityRecords.filter((row) => row.hrvMs != null)
    if (withHrv.length === 0) return null
    const total = withHrv.reduce((acc, row) => acc + (row.hrvMs ?? 0), 0)
    return Math.round(total / withHrv.length)
  }, [dataset])

  const circadianOffsetAH = useMemo(() => {
    if (!dataset) return 0
    return computeCircadianOffsetAH(dataset.sleepRecords)
  }, [dataset])

  return {
    dataset,
    overrideEnabled,
    setOverrideEnabled,
    importError,
    importFromJson,
    clearData,
    sleepAverageHours,
    activityAverageMinutes,
    derivedBPM,
    derivedHRV,
    circadianOffsetAH,
  }
}
