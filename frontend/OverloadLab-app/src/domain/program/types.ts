export type SetType = 'fixed' | 'amrap'

export interface ProgramSet {
  n: number
  type: SetType
  reps?: number
  min_reps?: number
}

export interface Workout {
  id: string
  day: number
  rest_seconds: number
  rest_after_days: number
  planned_reps_min: number
  sets: ProgramSet[]
}

export interface Level {
  id: string
  order: number
  label: string
  test_min: number
  test_max: number | null
  sessions_per_cycle: number
  workouts: Workout[]
}

export interface Maintenance {
  label: string
  target_reps: number
}

export interface Program {
  levels: Level[]
  maintenance: Maintenance
}

export interface ProgressionConfig {
  repeatCycleAfterConsecutiveFails: number | null
  allowTrainBeforeAvailableFrom: boolean
}
