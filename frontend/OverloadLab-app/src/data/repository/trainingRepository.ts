import type { LocalDate } from '../../lib/date'
import type { SessionEvent, SetLog, TestEvent, TrainingEvent } from '../../domain/progression/types'

export interface NewTestInput {
  date: LocalDate
  reps: number
}

export interface NewSessionInput {
  date: LocalDate
  workoutId: string
  levelId: string
  passed: boolean
  sets: SetLog[]
}

export interface SessionDraft {
  workoutId: string
  startedOn: LocalDate
  completedSets: number[]
  amrapReps: number | null
}

export interface TrainingRepository {
  listEvents(): Promise<TrainingEvent[]>
  saveTest(input: NewTestInput): Promise<TestEvent>
  saveSession(input: NewSessionInput): Promise<SessionEvent>
  getDraft(): Promise<SessionDraft | null>
  saveDraft(draft: SessionDraft): Promise<void>
  clearDraft(): Promise<void>
}
