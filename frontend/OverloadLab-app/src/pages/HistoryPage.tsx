import { useState } from 'react'
import { Link } from 'react-router'
import { useTrainingData } from '../app/hooks'
import { getLevel, getLevels, getWorkout } from '../domain/program/program'
import type { TrainingEvent } from '../domain/progression/types'

function formatShortDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number)
  return new Intl.DateTimeFormat('es-ES', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
  }).format(new Date(Date.UTC(year, month - 1, day)))
}

function sortNewestFirst(a: TrainingEvent, b: TrainingEvent): number {
  const byDate = b.date.localeCompare(a.date)
  if (byDate !== 0) return byDate
  if (a.kind !== b.kind) return a.kind === 'session' ? -1 : 1
  return b.id.localeCompare(a.id)
}

export function HistoryPage() {
  const { events, state, isLoading, error, refetch } = useTrainingData()
  const [showAll, setShowAll] = useState(false)
  const levels = getLevels()
  const ordered = events
    .filter((event) => event.kind === 'session' || event.kind === 'test')
    .sort(sortNewestFirst)
  const visibleEvents = showAll ? ordered : ordered.slice(0, 4)

  const currentLevel = state.levelId ? getLevel(state.levelId) : null
  const currentLevelOrder = currentLevel?.order ?? 0
  const totalLevels = levels.length
  const progressLevel = state.status === 'MAINTENANCE' ? totalLevels : currentLevelOrder
  const progressPercent = totalLevels > 0 ? Math.round((progressLevel / totalLevels) * 100) : 0
  const currentWorkoutIndex = state.workoutId && currentLevel
    ? currentLevel.workouts.findIndex((workout) => workout.id === state.workoutId)
    : -1
  const currentSession = currentWorkoutIndex >= 0 ? currentWorkoutIndex + 1 : 0
  const currentCycleTotal = currentLevel?.workouts.length ?? 0
  const levelRange = currentLevel
    ? `${currentLevel.test_min}${currentLevel.test_max === null ? '+' : `–${currentLevel.test_max}`}`
    : null
  const statusLabel = state.status === 'MAINTENANCE'
    ? 'Mantenimiento'
    : state.status === 'NO_TEST'
      ? 'Sin iniciar'
      : state.canTrainToday
        ? 'Listo hoy'
        : 'Descanso'

  return (
    <div className="history-page">
      <header className="history-header">
        <div className="history-brand">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 9v6m3-9v12m12-12v12m3-9v6M6 12h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="headline-md">Rutina</span>
        </div>
        <span className="history-level-pill">
          {currentLevel && levelRange
            ? `Nivel ${currentLevel.order} · ${levelRange}`
            : 'Sin nivel asignado'}
        </span>
      </header>

      <main className="history-main">
        {error && (
          <div className="banner-error col-span-full flex items-center justify-between gap-4" role="alert">
            <p className="body-md">No se pudo cargar el historial.</p>
            <button type="button" className="btn-secondary min-h-[44px]" onClick={() => void refetch()}>
              Reintentar
            </button>
          </div>
        )}

        <section aria-labelledby="progress-heading">
          {isLoading ? (
            <div className="card elev-1 flex flex-col gap-4" aria-label="Cargando progreso">
              <div className="skeleton h-4 w-32" />
              <div className="skeleton h-7 w-48" />
              <div className="skeleton h-2 w-full" />
              <div className="skeleton h-4 w-56" />
            </div>
          ) : (
            <article className="history-progress-card card elev-1 p-6">
              <header className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="label-sm text-outline">Progreso general</span>
                  <h1 id="progress-heading" className="headline-lg text-on-surface">
                    Nivel {progressLevel} de {totalLevels}
                  </h1>
                </div>
                <span className="stat-lg num text-accent">{progressPercent}%</span>
              </header>

              <div
                className="history-level-progress"
                role="img"
                aria-label={`Progreso general: nivel ${progressLevel} de ${totalLevels}`}
              >
                {levels.map((level) => {
                  const done = state.status === 'MAINTENANCE' || level.order < currentLevelOrder
                  const current = state.status === 'IN_PROGRESS' && level.order === currentLevelOrder
                  return (
                    <span
                      key={level.id}
                      className={`history-level-segment${done ? ' is-done' : ''}${current ? ' is-current' : ''}`}
                    />
                  )
                })}
              </div>

              <footer className="history-progress-footer">
                <span className="body-md muted">
                  {state.status === 'MAINTENANCE'
                    ? 'Programa completado'
                    : state.status === 'IN_PROGRESS'
                      ? `Ciclo actual: ${currentSession} de ${currentCycleTotal} sesiones`
                      : 'Haz el test inicial para empezar'}
                </span>
                <span className="label-sm text-on-surface-variant">{statusLabel}</span>
              </footer>
            </article>
          )}
        </section>

        <section className="history-records" aria-labelledby="history-heading">
          <div className="history-records-heading">
            <h2 id="history-heading" className="label-sm text-outline">Sesiones pasadas</h2>
            <div className="flex items-center gap-3">
              <span className="label-sm text-on-surface-variant">
                {showAll || ordered.length === 0
                  ? `${ordered.length} registros`
                  : `Últimas ${Math.min(4, ordered.length)}`}
              </span>
              {ordered.length > 4 && (
                <button
                  type="button"
                  className="history-toggle label-sm text-accent"
                  onClick={() => setShowAll((value) => !value)}
                >
                  {showAll ? 'Ver últimas 4' : 'Ver todo'}
                </button>
              )}
            </div>
          </div>

          {isLoading ? (
            <div className="flex flex-col gap-2" aria-hidden="true">
              {[0, 1, 2].map((item) => (
                <div key={item} className="card elev-1">
                  <div className="skeleton h-4 w-36" />
                  <div className="skeleton mt-2 h-4 w-48" />
                </div>
              ))}
            </div>
          ) : visibleEvents.length === 0 ? (
            <div className="card elev-1">
              <p className="headline-md text-on-surface">Sin actividad todavía</p>
              <p className="body-md muted mt-2">Cuando completes el test o una sesión, aparecerán aquí.</p>
              {state.status === 'NO_TEST' && (
                <Link className="btn-primary elev-3 label-lg mt-4" to="/test">Hacer test inicial</Link>
              )}
            </div>
          ) : (
            <div className="history-event-list">
              {visibleEvents.map((event) => {
                if (event.kind === 'test') {
                  const testLevel = getLevel(event.assignedLevelId)
                  return (
                    <article key={event.id} className="history-event card elev-1 px-4 py-3">
                      <div className="history-event-main">
                        <span className="history-event-dot is-test" aria-hidden="true" />
                        <div className="history-event-copy">
                          <span className="body-md text-on-surface">
                            {formatShortDate(event.date)} · Test inicial
                          </span>
                          <span className="label-sm text-on-surface-variant">
                            {event.reps} reps · Nivel {testLevel.order}
                          </span>
                        </div>
                      </div>
                      <div className="history-event-total">
                        <span className="stat-lg num text-accent">{event.reps}</span>
                        <span className="label-sm text-on-surface-variant">reps</span>
                      </div>
                    </article>
                  )
                }

                const workout = getWorkout(event.workoutId)
                const eventLevel = getLevel(event.levelId)
                const workoutIndex = eventLevel.workouts.findIndex((item) => item.id === event.workoutId)
                const totalWorkouts = eventLevel.workouts.length
                const totalReps = event.sets.reduce((sum, set) => sum + set.repsDone, 0)
                const breakdown = workout.sets.map((set) => {
                  const completedSet = event.sets.find((item) => item.setNumber === set.n)
                  return completedSet ? String(completedSet.repsDone) : '—'
                }).join(' · ')

                return (
                  <article key={event.id} className="history-event card elev-1 px-4 py-3">
                    <div className="history-event-main">
                      <span className={event.passed ? 'history-event-dot is-success' : 'history-event-dot is-error'} aria-hidden="true" />
                      <div className="history-event-copy">
                        <span className="body-md text-on-surface">
                          {formatShortDate(event.date)} · Nivel {eventLevel.order} ({workoutIndex + 1}/{totalWorkouts})
                        </span>
                        <span className={event.passed ? 'label-sm text-on-surface-variant' : 'label-sm text-error-text'}>
                          {breakdown}{event.passed ? '' : ' · Repetida'}
                        </span>
                      </div>
                    </div>
                    <div className="history-event-total">
                      <span className={event.passed ? 'stat-lg num text-success-text' : 'stat-lg num text-outline'}>
                        {totalReps}
                      </span>
                      <span className="label-sm text-on-surface-variant">total</span>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
