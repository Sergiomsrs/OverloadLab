import { Link } from 'react-router'
import { useTrainingData } from '../app/hooks'
import { getLevel, getWorkout } from '../domain/program/program'
import { formatLocalDate } from '../lib/date'

export function ResultPage() {
  const { state, workout, events } = useTrainingData()
  const last = [...events].reverse().find((e) => e.kind === 'session')

  if (!last || last.kind !== 'session') {
    return (
      <div className="flex min-h-[calc(100vh-40px)] flex-col justify-between">
        <section className="card elev-1">
          <h2 className="headline-lg text-on-surface">Sin resultado reciente</h2>
          <p className="body-md muted mt-2">Todavía no has guardado ninguna sesión.</p>
        </section>
        <Link className="btn-primary elev-3 label-lg" to="/">Volver a Hoy</Link>
      </div>
    )
  }

  const lastWorkout = getWorkout(last.workoutId)
  const lastLevel = getLevel(last.levelId)
  const totalReps = last.sets.reduce((sum, s) => sum + s.repsDone, 0)
  const amrapSet = lastWorkout.sets.find((s) => s.type === 'amrap')
  const amrapDone = last.sets.find((s) => s.setNumber === amrapSet?.n)
  const nextLevel = state.levelId ? getLevel(state.levelId) : null
  const nextWorkout = workout

  const movedUp = last.passed && state.levelId !== last.levelId
  const isSuccess = last.passed
  const cardClass = isSuccess ? 'card elev-success' : 'card elev-1'
  const borderStyle = !isSuccess
    ? { borderColor: 'rgba(239,68,68,0.40)' }
    : movedUp
      ? { borderColor: 'rgba(255,90,31,0.42)' }
      : undefined

  return (
    <div className="flex min-h-[calc(100vh-40px)] flex-col">
      <header className="topbar-min">
        <div>
          <p className="eyebrow">Rutina</p>
          <h1 className="headline-lg text-on-surface">Resultado</h1>
        </div>
      </header>

      <main className="stack flex-1">
        <section className={cardClass} style={borderStyle}>
          <div className={isSuccess ? 'inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[rgba(34,197,94,0.35)] bg-[rgba(34,197,94,0.10)] text-success-text' : 'inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[rgba(239,68,68,0.35)] bg-[rgba(239,68,68,0.10)] text-error-text'}>
            {isSuccess ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
            )}
          </div>
          <p className="label-sm text-on-surface-variant mt-4">{lastLevel.label} · <span className="num">{last.workoutId}</span></p>
          <h2 className="headline-lg text-on-surface mt-2">
            {movedUp ? 'Nivel completado' : isSuccess ? 'Sesión superada' : 'Sesión para repetir'}
          </h2>
          <p className="body-md muted mt-2">
            {movedUp
              ? `Pasas a ${nextLevel?.label ?? 'siguiente nivel'}.`
              : isSuccess
                ? 'Objetivo cumplido.'
                : 'Repite esta sesión en la próxima fecha disponible.'}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-[12px] border border-outline-variant bg-surface-container-low p-4">
              <p className="label-sm text-on-surface-variant">Total flexiones</p>
              <p className="stat-lg num text-on-surface mt-2">{totalReps}</p>
            </div>
            <div className="rounded-[12px] border border-outline-variant bg-surface-container-low p-4">
              <p className="label-sm text-on-surface-variant">Serie final</p>
              <p className="stat-lg num text-on-surface mt-2">
                {amrapDone ? amrapDone.repsDone : '—'}
                {amrapSet?.min_reps ? <span className="text-[16px] font-semibold text-on-surface-variant"> / mín. {amrapSet.min_reps}</span> : null}
              </p>
            </div>
          </div>
        </section>

        <section className="card elev-1">
          <p className="label-sm text-on-surface-variant">Próxima sesión</p>
          {state.status === 'MAINTENANCE' ? (
            <p className="headline-md text-on-surface mt-2">Mantenimiento</p>
          ) : (
            <>
              <p className="headline-md text-on-surface mt-2"><span className="num">{nextWorkout?.id ?? '-'}</span></p>
              <p className="body-md muted mt-2">
                Disponible: {state.availableFrom ? formatLocalDate(state.availableFrom) : 'Ya'}
              </p>
            </>
          )}
        </section>
      </main>

      <div className="pt-6">
        <Link className="btn-primary elev-3 label-lg" to="/">Volver a Hoy</Link>
      </div>
    </div>
  )
}
