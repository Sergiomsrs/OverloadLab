import { Link } from 'react-router'
import { useTrainingData } from '../app/hooks'
import { getLevel } from '../domain/program/program'
import { formatLocalDate } from '../lib/date'

export function HomePage() {
  const { state, workout, events, isLoading } = useTrainingData()

  if (isLoading) return <p className="body-md muted">Cargando...</p>

  if (state.status === 'NO_TEST') {
    return (
      <section className="stack">
        <div className="card elev-2">
          <p className="label-sm text-accent mb-3">Empieza aquí</p>
          <h2 className="headline-lg text-on-surface">Test inicial</h2>
          <p className="body-md muted mt-2">Haz el máximo de flexiones seguidas con buena forma. Con ese número se asigna tu nivel.</p>
          <div className="mt-6">
            <Link className="btn-primary elev-3 label-lg" to="/test">Hacer test inicial</Link>
          </div>
        </div>
      </section>
    )
  }

  if (state.status === 'MAINTENANCE') {
    return (
      <section className="stack">
        <div className="card elev-success">
          <div className="flex items-center justify-between gap-4 mb-4">
            <p className="label-sm text-success-text">Mantenimiento</p>
            <span className="inline-flex min-h-[28px] items-center rounded-full border border-[rgba(34,197,94,0.35)] bg-[rgba(34,197,94,0.10)] px-3 text-[12px] font-semibold text-success-text">MANTENIMIENTO</span>
          </div>
          <h2 className="headline-lg text-on-surface">Programa completado</h2>
          <p className="body-md muted mt-2">Completaste el nivel 60+. Sigue con la rutina de mantenimiento.</p>
          <div className="mt-6 flex gap-3">
            <Link className="btn-secondary label-lg" to="/historial">Ver progreso</Link>
            <Link className="btn-ghost label-lg" to="/test">Repetir test</Link>
          </div>
        </div>
      </section>
    )
  }

  const levelData = state.levelId ? getLevel(state.levelId) : null
  const total = levelData?.workouts.length ?? 0
  const workoutIndex = levelData && workout ? levelData.workouts.findIndex((item) => item.id === workout.id) : -1
  const position = workoutIndex >= 0 ? workoutIndex + 1 : 0
  const blocked = !state.canTrainToday
  const lastSession = [...events].reverse().find((e) => e.kind === 'session')
  const seriesPreview = workout?.sets.map((s) => s.type === 'amrap' ? `${s.min_reps}+` : `${s.reps}`).join(' · ') ?? ''

  return (
    <section className="stack">
      <div className={blocked ? 'card elev-1 border-warning/35' : 'card elev-2'} style={blocked ? { borderColor: 'rgba(245,158,11,0.35)' } : undefined}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="label-sm text-on-surface-variant">Sesión <span className="num">{position}</span> de <span className="num">{total}</span></p>
            <h2 className="headline-lg text-on-surface mt-2">{workout?.id}</h2>
          </div>
          {!blocked ? (
            <span className="inline-flex min-h-[28px] items-center rounded-full border border-[rgba(34,197,94,0.35)] bg-[rgba(34,197,94,0.10)] px-3 text-[12px] font-semibold text-success-text">Disponible hoy</span>
          ) : (
            <span className="inline-flex min-h-[28px] items-center rounded-full border border-[rgba(245,158,11,0.35)] bg-[rgba(245,158,11,0.10)] px-3 text-[12px] font-semibold text-warning-text">Descanso</span>
          )}
        </div>

        <div className="segmented mt-4" aria-label={`Progreso del ciclo: sesión ${position} de ${total}`}>
          {Array.from({ length: total }).map((_, i) => {
            const n = i + 1
            const cls = n < position ? 'segmented-bar is-done' : n === position ? 'segmented-bar is-current' : 'segmented-bar'
            return <div key={n} className={cls} />
          })}
        </div>

        <div className="mt-6">
          <p className="label-sm text-on-surface-variant">Series objetivo</p>
          <p className="stat-lg num text-on-surface mt-2">{seriesPreview}</p>
          <p className="body-md muted mt-3">Descanso entre series: <span className="num text-on-surface">{workout?.rest_seconds}s</span></p>
        </div>

        {blocked && state.availableFrom && (
          <p className="body-md mt-4" style={{ color: '#FBBF24' }}>
            Descansa hasta el {formatLocalDate(state.availableFrom)}.
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3">
          <Link className={blocked ? 'btn-secondary label-lg w-full' : 'btn-primary elev-3 label-lg'} to="/hoy">
            {blocked ? 'Ver sesión' : 'Empezar sesión'}
          </Link>
          <Link className="btn-ghost label-lg w-full" to="/test">Repetir test</Link>
        </div>
      </div>

      <div className="card elev-1">
        <p className="label-sm text-on-surface-variant">Descanso tras completar</p>
        <p className="headline-md text-on-surface mt-2"><span className="num">{workout?.rest_after_days}</span> {workout?.rest_after_days === 1 ? 'día' : 'días'} antes de la siguiente sesión</p>
        <p className="body-md muted mt-2">Si fallas la sesión, también respetas este descanso.</p>
      </div>

      <div className="card elev-1">
        <p className="label-sm text-on-surface-variant">Última sesión</p>
        {lastSession && lastSession.kind === 'session' ? (
          <div className="mt-2 flex items-start justify-between gap-4">
            <div>
              <p className="headline-md text-on-surface"><span className="num">{lastSession.workoutId}</span></p>
              <p className="body-md muted mt-1">{formatLocalDate(lastSession.date)}</p>
            </div>
            <span className={lastSession.passed ? 'text-[14px] font-semibold text-success-text' : 'text-[14px] font-semibold text-error-text'}>
              {lastSession.passed ? 'Superada' : 'Repetir'}
            </span>
          </div>
        ) : (
          <p className="body-md muted mt-2">Aún no hay sesiones registradas.</p>
        )}
      </div>
    </section>
  )
}
