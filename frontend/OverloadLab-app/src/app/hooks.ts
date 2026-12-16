import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { todayLocalDate, type LocalDate } from '../lib/date'
import { trainingRepository } from '../data/api/apiTrainingRepository'
import type { SetLog } from '../domain/progression/types'
import type { SessionDraft } from '../data/repository/trainingRepository'

const STATE_KEY = ['state']
const HISTORY_KEY = ['history']

export function useTrainingData() {
  const query = useQuery({
    queryKey: STATE_KEY,
    queryFn: () => trainingRepository.getState(),
  })
  const state = query.data ?? null
  return {
    ...query,
    state,
    today: todayLocalDate(),
    level: state?.level ?? null,
    workout: state?.workout ?? null,
  }
}

export function useHistory(page = 0, size = 100) {
  const query = useQuery({
    queryKey: [...HISTORY_KEY, page, size],
    queryFn: () => trainingRepository.getHistory(page, size),
  })
  const events = query.data?.content ?? []
  return { ...query, events, totalElements: query.data?.totalElements ?? 0 }
}

export function useDraft(workoutId: string | null) {
  return useQuery({
    queryKey: ['draft', workoutId],
    queryFn: () => trainingRepository.getDraft(),
    enabled: !!workoutId,
  })
}

export function useSaveTest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: { date: LocalDate; reps: number }) => trainingRepository.saveTest(input),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: STATE_KEY })
      await qc.invalidateQueries({ queryKey: HISTORY_KEY })
    },
  })
}

export function useSaveSession() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: { date: LocalDate; workoutId: string; sets: SetLog[] }) => {
      return trainingRepository.saveSession(input)
    },
    onSuccess: async () => {
      await trainingRepository.clearDraft()
      await qc.invalidateQueries({ queryKey: STATE_KEY })
      await qc.invalidateQueries({ queryKey: HISTORY_KEY })
      await qc.invalidateQueries({ queryKey: ['draft'] })
    },
  })
}

export function useSaveDraft() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (draft: SessionDraft) => trainingRepository.saveDraft(draft),
    onSuccess: async (_data, draft) => {
      await qc.invalidateQueries({ queryKey: ['draft', draft.workoutId] })
    },
  })
}
