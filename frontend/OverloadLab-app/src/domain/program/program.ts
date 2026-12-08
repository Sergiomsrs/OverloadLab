import rawProgram from '../../data/program/progresion_flexiones.json'
import type { Level, Program, Workout } from './types'

const program = rawProgram as unknown as Program

const levelsById = new Map<string, Level>(program.levels.map((level) => [level.id, level]))
const workoutsById = new Map<string, Workout>()
const workoutLevelById = new Map<string, string>()

for (const level of program.levels) {
  for (const workout of level.workouts) {
    workoutsById.set(workout.id, workout)
    workoutLevelById.set(workout.id, level.id)
  }
}

export function getProgram(): Program {
  return program
}

export function getLevels(): Level[] {
  return program.levels
}

export function getLevel(levelId: string): Level {
  const level = levelsById.get(levelId)
  if (!level) throw new Error(`Nivel no encontrado: ${levelId}`)
  return level
}

export function getWorkout(workoutId: string): Workout {
  const workout = workoutsById.get(workoutId)
  if (!workout) throw new Error(`Sesión no encontrada: ${workoutId}`)
  return workout
}

export function getWorkoutLevelId(workoutId: string): string {
  const levelId = workoutLevelById.get(workoutId)
  if (!levelId) throw new Error(`Nivel no encontrado para sesión: ${workoutId}`)
  return levelId
}

export function levelForReps(reps: number): Level {
  const level = program.levels.find((item) => reps >= item.test_min && (item.test_max === null || reps <= item.test_max))
  if (!level) throw new Error(`No hay nivel para ${reps} repeticiones`)
  return level
}

export function getNextWorkout(workoutId: string): { kind: 'workout'; workoutId: string; levelId: string } | { kind: 'level'; levelId: string } | { kind: 'maintenance' } {
  const levelId = getWorkoutLevelId(workoutId)
  const level = getLevel(levelId)
  const index = level.workouts.findIndex((workout) => workout.id === workoutId)
  if (index < 0) throw new Error(`Sesión no encontrada en nivel: ${workoutId}`)
  if (index < level.workouts.length - 1) {
    return { kind: 'workout', workoutId: level.workouts[index + 1].id, levelId }
  }
  const nextLevel = program.levels.find((item) => item.order === level.order + 1)
  if (!nextLevel) return { kind: 'maintenance' }
  return { kind: 'level', levelId: nextLevel.id }
}

export function getFirstWorkoutId(levelId: string): string {
  return getLevel(levelId).workouts[0].id
}
