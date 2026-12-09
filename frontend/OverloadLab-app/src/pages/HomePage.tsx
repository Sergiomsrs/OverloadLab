import { Link } from 'react-router'
import { AppHeader } from '../app/AppHeader'
import { useTrainingData } from '../app/hooks'
import { getLevel, getLevels, getProgram } from '../domain/program/program'
import { formatLocalDate } from '../lib/date'

function formatShortDate(date: string): string {
  const [, month, day] = date.split('-').map(Number)
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  return `${day} ${months[month - 1]}`
}

function relativeDate(date: string, today: string): string {
  const elapsedDays = Math.floor(
    (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${date}T00:00:00Z`)) / 86_400_000,
  )

  if (elapsedDays <= 0) return 'hoy'
  if (elapsedDays === 1) return 'ayer'
  return `hace ${elapsedDays} días`
}

function ArrowRightIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function HistoryIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 19V5m0 14h16M8 15v-3m4 3V7m4 8v-5m4 5V4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function HomePage() {
  const { state, workout, events, today, isLoading, error, refetch } = useTrainingData()
  const levels = getLevels()
  const tests = events
    .filter((event) => event.kind === 'test')
    .sort((a, b) => a.date.localeCompare(b.date))
  const firstTest = tests[0]
  const latestTest = tests[tests.length - 1]
  const sessions = events.filter((event) => event.kind === 'session')
  const totalReps = sessions.reduce(
    (total, session) => total + session.sets.reduce((sum, set) => sum + set.repsDone, 0),
    0,
  )
  const levelData = state.levelId ? getLevel(state.levelId) : null
  const totalWorkouts = levelData?.workouts.length ?? 0
  const workoutIndex = levelData && workout
    ? levelData.workouts.findIndex((item) => item.id === workout.id)
    : -1
  const position = workoutIndex >= 0 ? workoutIndex + 1 : 0
  const isMaintenance = state.status === 'MAINTENANCE'
  const isInProgress = state.status === 'IN_PROGRESS'
  const blocked = isInProgress && !state.canTrainToday
  const progress = isMaintenance
    ? 100
    : totalWorkouts > 0
      ? Math.round((position / totalWorkouts) * 100)
      : 0
  const range = levelData
    ? `${levelData.test_min}${levelData.test_max === null ? '+' : `–${levelData.test_max}`}`
    : ''
  const seriesPreview = workout?.sets
    .map((set) => set.type === 'amrap' ? `${set.min_reps}+` : `${set.reps}`)
    .join(' · ') ?? ''
  const restDays = workout?.rest_after_days

  return (
    <div className="home-page">
      <img
        className="home-background-image"
        src="/images/fondo_suelo_gimnasio.webp"
        alt=""
        aria-hidden="true"
      />
      <div
        className="home-background-scrim"
        aria-hidden="true"
        style={{
          background: 'linear-gradient(180deg, rgba(9, 11, 14, 0.42) 0%, rgba(9, 11, 14, 0.84) 45%, #090B0E 90%)',
        }}
      />
      <AppHeader>
        <Link className="app-header-action" to="/test">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 7h16M7 4v6m10-6v6M5 12h14v8H5z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Test
        </Link>
      </AppHeader>

      <main className="home-main relative z-10">
        {error ? (
          <div className="banner-error flex items-center justify-between gap-4" role="alert">
            <p className="body-md">No se pudo cargar el entrenamiento.</p>
            <button type="button" className="btn-secondary min-h-[44px]" onClick={() => void refetch()}>
              Reintentar
            </button>
          </div>
        ) : isLoading ? (
          <div className="home-loading" aria-label="Cargando entrenamiento">
            <div className="skeleton h-4 w-28" />
            <div className="skeleton h-8 w-64" />
            <div className="skeleton mt-4 h-64 w-full rounded-[16px]" />
            <div className="grid grid-cols-2 gap-3">
              <div className="skeleton h-28 rounded-[16px]" />
              <div className="skeleton h-28 rounded-[16px]" />
            </div>
          </div>
        ) : (
          <>
            <section className="home-intro" aria-labelledby="home-title">
              <span className="label-sm text-accent">
                {isMaintenance ? 'Reto completado' : isInProgress ? 'Reto activo' : 'Empieza aquí'}
              </span>
              <h1 id="home-title" className="headline-lg text-on-surface">
                {isMaintenance
                  ? 'Plan completado · Flexiones'
                  : `Plan ${levels.length} Niveles · Flexiones`}
              </h1>
              <p className="body-md muted">
                {firstTest
                  ? `En curso desde el ${formatShortDate(firstTest.date)} · Objetivo: mantenimiento`
                  : 'Empieza con un test inicial y encuentra tu nivel.'}
              </p>
            </section>

            <section className="home-status-section" aria-label="Estado actual">
              <article className={`home-status-card card p-6 ${isMaintenance ? 'elev-success' : 'elev-2'}`}>
                <header className="flex items-center justify-between gap-2">
                  <span className="label-sm text-outline">Estado actual</span>
                  <span className={`home-status-badge ${isMaintenance ? 'is-success' : blocked ? 'is-warning' : 'is-ready'}`}>
                    {isMaintenance ? 'Mantenimiento' : isInProgress ? blocked ? 'Descanso' : 'Listo hoy' : 'Sin empezar'}
                  </span>
                </header>

                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="home-level">
                      {isMaintenance
                        ? 'Completado'
                        : levelData
                          ? `Nivel ${String(levelData.order).padStart(2, '0')}`
                          : 'Tu primer test'}
                    </p>
                    <p className="body-md muted mt-1">
                      {isMaintenance
                        ? `${levels.length} niveles completados`
                        : levelData
                          ? `Rango ${range} · Sesión ${position} de ${totalWorkouts}`
                          : 'Asigna tu nivel con una prueba inicial'}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className={isMaintenance ? 'stat-lg num text-success-text' : 'stat-lg num text-accent'}>
                      {progress}%
                    </span>
                    <span className="label-sm text-outline">del plan</span>
                  </div>
                </div>

                {(levelData || (isInProgress && workout)) && (
                  <div className="home-cycle-group">
                    {levelData && (
                      <div
                        className="home-cycle"
                        role="img"
                        aria-label={isMaintenance ? 'Programa completado' : `Ciclo actual: sesión ${position} de ${totalWorkouts}`}
                      >
                        {levelData.workouts.map((item, index) => {
                          const done = isMaintenance || index + 1 < position
                          const current = !isMaintenance && index + 1 === position
                          return (
                            <span
                              key={item.id}
                              className={`home-cycle-segment${done ? ' is-done' : ''}${current ? ' is-current' : ''}`}
                            />
                          )
                        })}
                      </div>
                    )}
                    {isInProgress && workout && (
                      <p className="body-md muted">
                        {blocked ? 'Próxima sesión' : 'Toca hoy'}: <span className="num text-on-surface">{seriesPreview}</span>
                      </p>
                    )}
                  </div>
                )}

                <footer>
                  {isMaintenance ? (
                    <Link className="btn-primary elev-3 label-lg" to="/test">
                      Repetir test <ArrowRightIcon />
                    </Link>
                  ) : isInProgress ? (
                    <Link className="btn-primary elev-3 label-lg" to="/hoy">
                      {blocked ? 'Ver sesión' : 'Ir a entrenar hoy'} <ArrowRightIcon />
                    </Link>
                  ) : (
                    <Link className="btn-primary elev-3 label-lg" to="/test">
                      Hacer test inicial <ArrowRightIcon />
                    </Link>
                  )}
                </footer>
              </article>
            </section>

            <div className="home-side">
              <section className="home-metrics" aria-label="Resumen acumulado">
                <article className="home-metric card elev-1">
                  <span className="label-sm text-outline">Acumulado</span>
                  <div>
                    <span className="stat-lg num text-on-surface">{new Intl.NumberFormat('es-ES').format(totalReps)}</span>
                    <p className="body-md muted mt-1">flexiones totales</p>
                  </div>
                </article>
                <article className="home-metric card elev-1">
                  <span className="label-sm text-outline">Última máxima</span>
                  <div>
                    <span className="stat-lg num text-success-text">{latestTest?.reps ?? '—'}</span>
                    <p className="body-md muted mt-1">
                      {latestTest ? relativeDate(latestTest.date, today) : 'Sin test registrado'}
                    </p>
                  </div>
                </article>
              </section>

              <section aria-label="Accesos">
                <Link className="home-history-link card elev-1" to="/historial">
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="text-accent"><HistoryIcon /></span>
                    <span className="body-md">Ver progreso e historial</span>
                  </span>
                  <span className="home-chevron" aria-hidden="true">›</span>
                </Link>
              </section>
            </div>
            <footer className="home-footer relative z-10">
              <span className="label-sm text-outline">
                {restDays !== undefined
                  ? `Descanso entre sesiones: ${restDays} ${restDays === 1 ? 'día' : 'días'}`
                  : isMaintenance
                    ? getProgram().maintenance.label
                    : 'Completa el test para empezar'}
              </span>
              <span className="label-sm num text-on-surface-variant">
                {sessions.length} {sessions.length === 1 ? 'sesión' : 'sesiones'}
              </span>
            </footer>
          </>
        )}
      </main>
    </div>
  )
}
