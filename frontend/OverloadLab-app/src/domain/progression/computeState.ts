import { addDays, compareLocalDate, type LocalDate } from '../../lib/date'
import { getFirstWorkoutId, getNextWorkout, getWorkout, levelForReps } from '../program/program'
import type { ProgressionConfig } from '../program/types'
import type { TrainingEvent, TrainingState } from './types'

function sortEvents(events: TrainingEvent[]): TrainingEvent[] {
  return [...events].sort((a, b) => {
    const byDate = compareLocalDate(a.date, b.date)
    if (byDate !== 0) return byDate
    if (a.kind !== b.kind) return a.kind === 'test' ? -1 : 1
    return a.id.localeCompare(b.id)
  })
}

export function computeState(events: TrainingEvent[], today: LocalDate, config: ProgressionConfig): TrainingState {
  const ordered = sortEvents(events)

  let status: TrainingState['status'] = 'NO_TEST'
  let levelId: string | null = null
  let workoutId: string | null = null
  let availableFrom: LocalDate | null = null
  let lastEventDate: LocalDate | null = null
  let lastTestIndex = -1
  let consecutiveFails = 0

  for (let index = 0; index < ordered.length; index += 1) {
    const event = ordered[index]
    lastEventDate = event.date
    if (event.kind === 'test') {
      const level = levelForReps(event.reps)
      status = 'IN_PROGRESS'
      levelId = level.id
      workoutId = getFirstWorkoutId(level.id)
      availableFrom = event.date
      lastTestIndex = index
      consecutiveFails = 0
      continue
    }

    if (status === 'NO_TEST' || !levelId || !workoutId) {
      continue
    }

    const workout = getWorkout(event.workoutId)
    if (event.passed) {
      consecutiveFails = 0
      const next = getNextWorkout(event.workoutId)
      if (next.kind === 'workout') {
        levelId = next.levelId
        workoutId = next.workoutId
        status = 'IN_PROGRESS'
      } else if (next.kind === 'level') {
        levelId = next.levelId
        workoutId = getFirstWorkoutId(next.levelId)
        status = 'IN_PROGRESS'
      } else {
        status = 'MAINTENANCE'
        levelId = event.levelId
        workoutId = null
      }
    } else {
      consecutiveFails += 1
      levelId = event.levelId
      workoutId = event.workoutId
      status = 'IN_PROGRESS'
      const limit = config.repeatCycleAfterConsecutiveFails
      if (limit !== null && consecutiveFails >= limit) {
        workoutId = getFirstWorkoutId(event.levelId)
        consecutiveFails = 0
      }
    }

    availableFrom = addDays(event.date, workout.rest_after_days + 1)
  }

  let attempt = 0
  if (workoutId) {
    const count = ordered.filter((event, index) => (
      event.kind === 'session' &&
      event.workoutId === workoutId &&
      index > lastTestIndex
    )).length
    attempt = 1 + count
  }

  return {
    status,
    levelId,
    workoutId,
    attempt,
    availableFrom,
    canTrainToday: availableFrom === null ? status === 'IN_PROGRESS' : compareLocalDate(today, availableFrom) >= 0,
    lastEventDate,
  }
}
