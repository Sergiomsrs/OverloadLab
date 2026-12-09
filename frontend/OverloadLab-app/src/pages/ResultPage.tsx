import { Link } from 'react-router'
import { AppHeader } from '../app/AppHeader'
import { useTrainingData } from '../app/hooks'
import { getLevel, getWorkout } from '../domain/program/program'
import { formatLocalDate } from '../lib/date'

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
  const { state, events } = useTrainingData()
  const last = [...events].reverse().find((event) => event.kind === 'session')

  if (!last || last.kind !== 'session') {
    return (
      <div className="result-page">
        <AppHeader bleed subtitle="Resultados" />
        <main className="result-main">
          <section className="result-card card elev-1 p-6">
            <ResultIcon success={false} />
            <div>
              <h1 className="headline-lg text-on-surface">Sin resultado reciente</h1>
              <p className="body-md muted mt-2">Todavía no has guardado ninguna sesión.</p>
            </div>
          </section>
        </main>
        <footer className="result-dock sticky bottom-0 -mx-4 border-t border-outline-variant bg-surface px-4 pt-3 pb-4">
          <Link className="btn-primary elev-3 label-lg" to="/inicio">Volver a Hoy</Link>
        </footer>
      </div>
    )
  }

  const lastWorkout = getWorkout(last.workoutId)
  const lastLevel = getLevel(last.levelId)
  const totalReps = last.sets.reduce((sum, set) => sum + set.repsDone, 0)
  const amrapSet = lastWorkout.sets.find((set) => set.type === 'amrap')
  const amrapDone = last.sets.find((set) => set.setNumber === amrapSet?.n)
  const nextLevel = state.levelId ? getLevel(state.levelId) : null
  const nextWorkout = state.workoutId ? getWorkout(state.workoutId) : null
  const lastWorkoutIndex = lastLevel.workouts.findIndex((workout) => workout.id === last.workoutId)
  const nextWorkoutIndex = nextLevel && nextWorkout
    ? nextLevel.workouts.findIndex((workout) => workout.id === nextWorkout.id)
    : -1
  const nextPosition = nextWorkoutIndex >= 0 ? nextWorkoutIndex + 1 : 0
  const completedProgram = state.status === 'MAINTENANCE' && last.passed
  const success = last.passed
  const movedUp = success && (state.levelId !== last.levelId || completedProgram)
  const badgeLabel = success ? 'Completada' : 'Repetir'
  const title = completedProgram
    ? 'Programa completado'
    : movedUp
      ? 'Nivel completado'
      : success
        ? 'Sesión superada'
        : 'Sesión para repetir'
  const description = completedProgram
    ? 'Has completado todos los niveles. ¡Enhorabuena!'
    : movedUp
      ? `Pasas a ${nextLevel?.label ?? 'mantenimiento'}.`
      : success
        ? 'Todas las series completadas y mínimo superado.'
        : 'No se alcanzó el objetivo. Repite esta sesión en la próxima fecha disponible.'
  const restDays = lastWorkout.rest_after_days
  const resultCardClass = success ? 'result-card card elev-success p-6' : 'result-card card elev-1 p-6'

  return (
    <div className="result-page">
      <AppHeader bleed subtitle={`Nivel ${lastLevel.order} · Sesión ${lastWorkoutIndex + 1} de ${lastLevel.workouts.length}`}>
        <span className={success ? 'result-badge is-success' : 'result-badge is-error'}>{badgeLabel}</span>
      </AppHeader>

      <main className="result-main">
        <section aria-labelledby="result-title">
          <article className={resultCardClass}>
            <div className="result-heading">
              <ResultIcon success={success} />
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
                  <span className={success ? 'display-hero num text-success-text' : 'display-hero num text-on-surface'}>
                    {amrapDone?.repsDone ?? '—'}
                  </span>
                  {amrapSet && (
                    <span className="body-md num muted">/ mín. {amrapSet.min_reps}</span>
                  )}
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
                {completedProgram
                  ? 'Objetivo alcanzado'
                  : `Descanso · ${restDays} ${restDays === 1 ? 'día' : 'días'}`}
              </span>
            </header>
            <h2 className="headline-md text-on-surface">
              {completedProgram
                ? 'Mantenimiento'
                : nextWorkout && nextLevel
                  ? `Sesión ${nextPosition} de ${nextLevel.workouts.length} · Nivel ${nextLevel.order}`
                  : 'Próxima sesión'}
            </h2>
            <p className="body-md muted">
              {completedProgram
                ? 'Sigue con la rutina de mantenimiento.'
                : state.availableFrom
                  ? `Disponible el ${formatLocalDate(state.availableFrom)}. El descanso también forma parte del ciclo.`
                  : 'La próxima sesión estará disponible hoy.'}
            </p>
          </article>
        </section>
      </main>

      <footer className="result-dock sticky bottom-0 -mx-4 border-t border-outline-variant bg-surface px-4 pt-3 pb-4">
        <Link className="btn-primary elev-3 label-lg" to="/inicio">Volver a Hoy</Link>
      </footer>
    </div>
  )
}
