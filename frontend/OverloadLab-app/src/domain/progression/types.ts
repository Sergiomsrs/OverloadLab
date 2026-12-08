import type { LocalDate } from '../../lib/date'

export interface TestEvent {
  kind: 'test'
  id: string
  date: LocalDate
  reps: number
  assignedLevelId: string
}

export interface SetLog {
  setNumber: number
  repsDone: number
}

export interface SessionEvent {
  kind: 'session'
  id: string
  date: LocalDate
  workoutId: string
  levelId: string
  passed: boolean
  sets: SetLog[]
}

export type TrainingEvent = TestEvent | SessionEvent

export type TrainingStatus = 'NO_TEST' | 'IN_PROGRESS' | 'MAINTENANCE'

export interface TrainingState {
  status: TrainingStatus
  levelId: string | null
  workoutId: string | null
  attempt: number
  availableFrom: LocalDate | null
  canTrainToday: boolean
  lastEventDate: LocalDate | null
}
