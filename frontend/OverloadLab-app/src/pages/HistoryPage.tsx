import { useTrainingData } from '../app/hooks'
import { getLevel, getLevels, getWorkout } from '../domain/program/program'
import { formatLocalDate } from '../lib/date'

export function HistoryPage() {
  const { events, state, isLoading, error, refetch } = useTrainingData()
  const levels = getLevels()
  const ordered = [...events].reverse().filter((e) => e.kind === 'session' || e.kind === 'test')

  const currentLevelOrder = state.levelId ? getLevel(state.levelId).order : 0
  const completedLevels = state.status === 'MAINTENANCE' ? 12 : Math.max(0, currentLevelOrder - 1)
  const pct = Math.round((completedLevels / 12) * 100)

  return (
    <section className="stack">
      {error && (
        <div className="banner-error flex items-center justify-between gap-4" role="alert">
          <p className="body-md">No se pudo cargar el historial.</p>
          <button type="button" className="btn-secondary min-h-[44px]" onClick={() => void refetch()}>Reintentar</button>
        </div>
      )}

      <div className="card elev-1">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="label-sm text-on-surface-variant">Progreso</p>
            <h2 className="headline-lg text-on-surface mt-2">Nivel <span className="num">{currentLevelOrder || 0}</span> de <span className="num">12</span></h2>
          </div>
          <p className="stat-lg num text-primary">{pct}%</p>
        </div>
        <div className="segmented mt-4" aria-label={`Progreso general: ${completedLevels} de 12 niveles completados`}>
          {levels.map((l) => {
            const done = state.status === 'MAINTENANCE' ? true : l.order < currentLevelOrder
            const current = state.status !== 'MAINTENANCE' && l.order === currentLevelOrder
            return <div key={l.id} className={done ? 'segmented-bar is-done' : current ? 'segmented-bar is-current' : 'segmented-bar'} />
          })}
        </div>
        <p className="body-md muted mt-3">
          {state.status === 'MAINTENANCE' ? 'Programa completado.' : state.levelId ? `Nivel actual: ${getLevel(state.levelId).label}.` : 'Haz el test inicial para empezar.'}
        </p>
      </div>

      <div>
        <div className="flex items-end justify-between gap-4 px-1 mb-3">
          <h3 className="headline-md text-on-surface">Historial</h3>
          <p className="label-sm text-on-surface-variant"><span className="num">{ordered.length}</span> registros</p>
        </div>

        {isLoading && (
          <div className="stack" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="card elev-1">
                <div className="skeleton h-4 w-32" />
                <div className="skeleton h-4 w-48 mt-3" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && ordered.length === 0 && (
          <div className="card elev-1">
            <p className="headline-md text-on-surface">Sin actividad</p>
            <p className="body-md muted mt-2">Cuando completes el test o una sesión, aparecerán aquí.</p>
          </div>
        )}

        {!isLoading && ordered.length > 0 && (
          <div className="flex flex-col gap-3">
            {ordered.map((event) => {
              if (event.kind === 'test') {
                return (
                  <div key={event.id} className="card elev-1">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 gap-3">
                        <span className="mt-1 h-2.5 w-2.5 flex-none rounded-full bg-primary" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="body-md text-on-surface font-semibold">Test inicial · <span className="num">{event.reps}</span> reps</p>
                          <p className="body-md muted mt-1">{formatLocalDate(event.date)} · Nivel {event.assignedLevelId}</p>
                        </div>
                      </div>
                      <span className="label-sm num text-on-surface-variant">TEST</span>
                    </div>
                  </div>
                )
              }

              const workoutDef = getWorkout(event.workoutId)
              const totalReps = event.sets.reduce((sum, s) => sum + s.repsDone, 0)
              const breakdown = workoutDef.sets.map((s) => {
                const done = event.sets.find((x) => x.setNumber === s.n)
                return done ? String(done.repsDone) : '—'
              }).join(' · ')

              return (
                <div key={event.id} className="card elev-1">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex min-w-0 gap-3">
                      <span className={event.passed ? 'mt-1 h-2.5 w-2.5 flex-none rounded-full bg-success' : 'mt-1 h-2.5 w-2.5 flex-none rounded-full bg-error'} aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="body-md text-on-surface font-semibold">
                          <span className="num">{event.workoutId}</span> <span className="text-on-surface-variant font-normal">· {event.passed ? 'Superada' : 'Repetir'}</span>
                        </p>
                        <p className="body-md muted mt-1 truncate">{formatLocalDate(event.date)} · <span className="num">{breakdown}</span></p>
                      </div>
                    </div>
                    <div className="text-right flex-none">
                      <p className="headline-md num text-on-surface">{totalReps}</p>
                      <p className="label-sm text-on-surface-variant mt-1">total</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
