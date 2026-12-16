import type { ApiPageResponse, ApiHistoryItem, ApiTrainingState } from './types'
import { apiFetch } from './http'
import type {
  NewSessionInput,
  NewTestInput,
  SessionDraft,
  SessionResult,
  TrainingRepository,
} from '../repository/trainingRepository'

const DRAFT_KEY = 'overloadlab.draft.v1'

function readDraft(): SessionDraft | null {
  const raw = localStorage.getItem(DRAFT_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as SessionDraft
  } catch {
    return null
  }
}

export class ApiTrainingRepository implements TrainingRepository {
  getState(): Promise<ApiTrainingState> {
    return apiFetch<ApiTrainingState>('/api/me/state', { auth: true })
  }

  getHistory(page: number, size: number): Promise<ApiPageResponse<ApiHistoryItem>> {
    return apiFetch<ApiPageResponse<ApiHistoryItem>>(`/api/me/history?page=${page}&size=${size}`, { auth: true })
  }

  async saveTest(input: NewTestInput): Promise<ApiTrainingState> {
    const response = await apiFetch<{ state: ApiTrainingState }>('/api/me/test', {
      method: 'POST',
      auth: true,
      body: { reps: input.reps, takenOn: input.date },
    })
    return response.state
  }

  saveSession(input: NewSessionInput): Promise<SessionResult> {
    return apiFetch<SessionResult>('/api/me/sessions', {
      method: 'POST',
      auth: true,
      body: {
        workoutId: input.workoutId,
        doneOn: input.date,
        sets: input.sets.map((set) => ({ n: set.setNumber, repsDone: set.repsDone })),
      },
    })
  }

  async getDraft(): Promise<SessionDraft | null> {
    return readDraft()
  }

  async saveDraft(draft: SessionDraft): Promise<void> {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  }

  async clearDraft(): Promise<void> {
    localStorage.removeItem(DRAFT_KEY)
  }
}

export const trainingRepository = new ApiTrainingRepository()
