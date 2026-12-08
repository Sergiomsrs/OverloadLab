import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { computeState } from '../domain/progression/computeState'
import { evaluateSession } from '../domain/progression/evaluateSession'
import { getLevel, getWorkout } from '../domain/program/program'
import type { ProgressionConfig } from '../domain/program/types'
import type { SetLog } from '../domain/progression/types'
import { trainingRepository } from '../data/local/localStorageRepository'
import { todayLocalDate, type LocalDate } from '../lib/date'
import type { SessionDraft } from '../data/repository/trainingRepository'

export const config: ProgressionConfig = {
  repeatCycleAfterConsecutiveFails: null,
  allowTrainBeforeAvailableFrom: true,
}

const EVENTS_KEY = ['events']

export function useTrainingData() {
  const query = useQuery({
    queryKey: EVENTS_KEY,
    queryFn: () => trainingRepository.listEvents(),
  })
  const events = query.data ?? []
  const today = todayLocalDate()
  const state = computeState(events, today, config)
  const workout = state.workoutId ? getWorkout(state.workoutId) : null
  const level = state.levelId ? getLevel(state.levelId) : null
  return { ...query, events, today, state, workout, level }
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
      await qc.invalidateQueries({ queryKey: EVENTS_KEY })
    },
  })
}

export function useSaveSession() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: { date: LocalDate; workoutId: string; levelId: string; sets: SetLog[] }) => {
      const workout = getWorkout(input.workoutId)
      const passed = evaluateSession(workout, input.sets)
      return trainingRepository.saveSession({ ...input, passed })
    },
    onSuccess: async () => {
      await trainingRepository.clearDraft()
      await qc.invalidateQueries({ queryKey: EVENTS_KEY })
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
