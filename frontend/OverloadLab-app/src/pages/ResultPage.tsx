import { Link, useLocation } from 'react-router'
import { AppHeader } from '../app/AppHeader'
import { useHistory, useTrainingData } from '../app/hooks'
import { getLevel, getWorkout } from '../domain/program/program'
import { formatLocalDate } from '../lib/date'
import type { SessionResult } from '../data/repository/trainingRepository'
import type { SetLog } from '../domain/progression/types'

type ResultLocationState = {
  result?: SessionResult
  sets?: SetLog[]
  workoutId?: string
  levelId?: string
}

type DisplaySet = {
  type: 'fixed' | 'amrap'
  repsDone: number
}

function ResultIcon({ success }: { success: boolean }) {
  return (
    <span className={success ? 'result-icon is-success' : 'result-icon is-error'} aria-hidden="true">
      {success ? (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <path d="m7 7 10 10M17 7 7 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
    </span>
  )
}

export function ResultPage() {
  const location = useLocation()
  const { state } = useTrainingData()
  const { events } = useHistory()
  const navigation = (location.state as ResultLocationState | null) ?? {}
  const result = navigation.result ?? null
  const effectiveState = result?.state ?? state
  const last = events.find((event) => event.kind === 'session')
  const passed = result?.passed ?? last?.passed ?? false
  const lastWorkoutId = navigation.workoutId ?? last?.workoutId ?? undefined
  const lastLevelId = navigation.levelId ?? last?.levelId ?? undefined
  const lastWorkout = lastWorkoutId ? getWorkout(lastWorkoutId) : null
  const lastLevel = lastLevelId ? getLevel(lastLevelId) : null
  const sets = effectiveState?.workout?.sets ?? lastWorkout?.sets ?? []
  const recordedSets: DisplaySet[] = navigation.sets
    ? sets.flatMap((setDefinition) => {
        const logged = navigation.sets?.find((set) => set.setNumber === setDefinition.n)
        return logged ? [{ type: setDefinition.type, repsDone: logged.repsDone }] : []
      })
    : (last?.sets ?? []).map((set) => ({ type: set.type, repsDone: set.repsDone }))
  const totalReps = recordedSets.length > 0
    ? recordedSets.reduce((sum, set) => sum + set.repsDone, 0)
    : last?.totalReps ?? 0
  const amrapSet = sets.find((set) => set.type === 'amrap')
  const amrapDone = recordedSets.find((set) => set.type === 'amrap')
  const nextLevel = effectiveState?.level ?? null
  const nextWorkout = effectiveState?.workout ?? null
  const lastWorkoutIndex = lastLevel && lastWorkoutId
    ? lastLevel.workouts.findIndex((workout) => workout.id === lastWorkoutId)
    : -1
  const nextWorkoutIndex = nextLevel && nextWorkout
    ? nextLevel.workouts.findIndex((workout) => workout.id === nextWorkout.id)
    : -1
  const nextPosition = nextWorkoutIndex >= 0 ? nextWorkoutIndex + 1 : 0
  const completedProgram = effectiveState?.status === 'MAINTENANCE' && passed
  const movedUp = passed && (effectiveState?.levelId !== lastLevelId || completedProgram)
  const badgeLabel = passed ? 'Completada' : 'Repetir'
  const title = completedProgram ? 'Programa completado' : movedUp ? 'Nivel completado' : passed ? 'Sesión superada' : 'Sesión para repetir'
  const description = completedProgram
    ? 'Has completado todos los niveles. ¡Enhorabuena!'
    : movedUp
      ? `Pasas a ${nextLevel?.label ?? 'mantenimiento'}.`
      : passed
        ? 'Todas las series completadas y mínimo superado.'
        : 'No se alcanzó el objetivo. Repite esta sesión en la próxima fecha disponible.'
  const restDays = effectiveState?.workout?.rest_after_days ?? lastWorkout?.rest_after_days ?? 0
  const availableFrom = effectiveState?.availableFrom ?? null
  const resultCardClass = passed ? 'result-card card elev-success p-6' : 'result-card card elev-1 p-6'

  return (
    <div className="result-page">
      <AppHeader subtitle={lastLevel && lastWorkoutIndex >= 0 ? `Nivel ${lastLevel.order} · Sesión ${lastWorkoutIndex + 1} de ${lastLevel.workouts.length}` : 'Resultados'}>
        <span className={passed ? 'result-badge is-success' : 'result-badge is-error'}>{badgeLabel}</span>
      </AppHeader>

      <main className="result-main">
        <section aria-labelledby="result-title">
          <article className={resultCardClass}>
            <div className="result-heading">
              <ResultIcon success={passed} />
              <div className="min-w-0">
                <h1 id="result-title" className="headline-lg text-on-surface">{title}</h1>
                <p className="body-md muted mt-1">{description}</p>
              </div>
            </div>

            <div className="result-stats">
              <div className="result-stat">
                <span className="label-sm text-outline">Total flexiones</span>
                <span className="display-hero num text-on-surface">{totalReps}</span>
              </div>
              <div className="result-stat">
                <span className="label-sm text-outline">Serie final</span>
                <span className="result-final-value">
                  <span className={passed ? 'display-hero num text-success-text' : 'display-hero num text-on-surface'}>
                    {amrapDone?.repsDone ?? '—'}
                  </span>
                  {amrapSet && <span className="body-md num muted">/ mín. {amrapSet.min_reps}</span>}
                </span>
              </div>
            </div>
          </article>
        </section>

        <section aria-label="Próximo paso">
          <article className="result-next-card card elev-1">
            <header className="flex items-center justify-between gap-2">
              <span className="label-sm text-accent">Próximo paso</span>
              <span className="label-sm text-warning-text">
                {completedProgram ? 'Objetivo alcanzado' : `Descanso · ${restDays} ${restDays === 1 ? 'día' : 'días'}`}
              </span>
            </header>
            <h2 className="headline-md text-on-surface">
              {completedProgram ? 'Mantenimiento' : nextWorkout && nextLevel ? `Sesión ${nextPosition} de ${nextLevel.workouts.length} · Nivel ${nextLevel.order}` : 'Próxima sesión'}
            </h2>
            <p className="body-md muted">
              {completedProgram
                ? 'Sigue con la rutina de mantenimiento.'
                : availableFrom
                  ? `Disponible el ${formatLocalDate(availableFrom)}. El descanso también forma parte del ciclo.`
                  : 'La próxima sesión estará disponible hoy.'}
            </p>
          </article>
        </section>
      </main>

      <footer className="result-dock sticky bottom-0 border-t border-outline-variant bg-surface px-4 pt-3 pb-4">
        <Link className="btn-primary elev-3 label-lg" to="/inicio">Volver a Hoy</Link>
      </footer>
    </div>
  )
}
