import { levelForReps } from '../../domain/program/program'
import type { TrainingEvent, TestEvent, SessionEvent } from '../../domain/progression/types'
import type { NewSessionInput, NewTestInput, SessionDraft, TrainingRepository } from '../repository/trainingRepository'

const EVENTS_KEY = 'overloadlab.events.v1'
const DRAFT_KEY = 'overloadlab.draft.v1'

interface StoredData {
  events: TrainingEvent[]
}

function readData(): StoredData {
  const raw = localStorage.getItem(EVENTS_KEY)
  if (!raw) return { events: [] }
  try {
    const parsed = JSON.parse(raw) as StoredData
    if (!Array.isArray(parsed.events)) return { events: [] }
    return parsed
  } catch {
    return { events: [] }
  }
}

function writeData(data: StoredData): void {
  localStorage.setItem(EVENTS_KEY, JSON.stringify(data))
}

function makeId(prefix: string): string {
  const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`
  return `${prefix}_${id}`
}

export class LocalStorageTrainingRepository implements TrainingRepository {
  async listEvents(): Promise<TrainingEvent[]> {
    return readData().events
  }

  async saveTest(input: NewTestInput): Promise<TestEvent> {
    const data = readData()
    const level = levelForReps(input.reps)
    const event: TestEvent = {
      kind: 'test',
      id: makeId('test'),
      date: input.date,
      reps: input.reps,
      assignedLevelId: level.id,
    }
    data.events.push(event)
    writeData(data)
    return event
  }

  async saveSession(input: NewSessionInput): Promise<SessionEvent> {
    const data = readData()
    const event: SessionEvent = {
      kind: 'session',
      id: makeId('session'),
      date: input.date,
      workoutId: input.workoutId,
      levelId: input.levelId,
      passed: input.passed,
      sets: input.sets,
    }
    data.events.push(event)
    writeData(data)
    return event
  }

  async getDraft(): Promise<SessionDraft | null> {
    const raw = localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as SessionDraft
    } catch {
      return null
    }
  }

  async saveDraft(draft: SessionDraft): Promise<void> {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  }

  async clearDraft(): Promise<void> {
    localStorage.removeItem(DRAFT_KEY)
  }
}

export const trainingRepository = new LocalStorageTrainingRepository()
