import type { LocalDate } from '../../lib/date'
import type { ApiHistoryItem, ApiPageResponse, ApiTrainingState } from '../api/types'
import type { SetLog } from '../../domain/progression/types'

export interface NewTestInput {
  date: LocalDate
  reps: number
}

export interface NewSessionInput {
  date: LocalDate
  workoutId: string
  sets: SetLog[]
}

export interface SessionDraft {
  workoutId: string
  startedOn: LocalDate
  completedSets: number[]
  amrapReps: number | null
}

export interface SessionResult {
  sessionId: string
  passed: boolean
  state: ApiTrainingState
}

export interface TrainingRepository {
  getState(): Promise<ApiTrainingState>
  getHistory(page: number, size: number): Promise<ApiPageResponse<ApiHistoryItem>>
  saveTest(input: NewTestInput): Promise<ApiTrainingState>
  saveSession(input: NewSessionInput): Promise<SessionResult>
  getDraft(): Promise<SessionDraft | null>
  saveDraft(draft: SessionDraft): Promise<void>
  clearDraft(): Promise<void>
}
