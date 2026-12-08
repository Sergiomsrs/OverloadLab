import type { Workout } from '../program/types'
import type { SetLog } from './types'

export function evaluateSession(workout: Workout, sets: SetLog[]): boolean {
  return workout.sets.every((setDef) => {
    const logged = sets.find((set) => set.setNumber === setDef.n)
    if (!logged) return false
    if (setDef.type === 'fixed') return logged.repsDone >= (setDef.reps ?? 0)
    return logged.repsDone >= (setDef.min_reps ?? 0)
  })
}
