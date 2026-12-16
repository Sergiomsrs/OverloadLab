import type { Level, Maintenance, Workout } from '../../domain/program/types'
import type { LocalDate } from '../../lib/date'
import type { TrainingStatus } from '../../domain/progression/types'

export interface ApiTrainingState {
  status: TrainingStatus
  levelId: string | null
  workoutId: string | null
  attempt: number
  availableFrom: LocalDate | null
  canTrainToday: boolean
  canTrainBeforeAvailableFrom: boolean
  lastEventDate: LocalDate | null
  level: Level | null
  workout: Workout | null
  maintenance: Maintenance | null
}

export interface ApiSetResponse {
  setNumber: number
  type: 'fixed' | 'amrap'
  targetReps: number | null
  minReps: number | null
  repsDone: number
}

export interface ApiHistoryItem {
  id: string
  kind: 'test' | 'session'
  date: LocalDate
  reps: number | null
  assignedLevelId: string | null
  workoutId: string | null
  levelId: string | null
  passed: boolean | null
  totalReps: number | null
  sets: ApiSetResponse[] | null
}

export interface ApiPageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface AuthResponse {
  token: string
  user: {
    id: string
    email: string
  }
}
