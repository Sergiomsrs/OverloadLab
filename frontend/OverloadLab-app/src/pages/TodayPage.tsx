import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AppHeader } from '../app/AppHeader'
import { useSaveDraft, useSaveSession, useTrainingData } from '../app/hooks'
import { trainingRepository } from '../data/api/apiTrainingRepository'
import { getLevel } from '../domain/program/program'
import type { SetLog } from '../domain/progression/types'
import type { Workout } from '../domain/program/types'

function formatClock(total: number): string {
  const safe = Math.max(0, total)
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function TodayPage() {
  const { state, workout, level, today, isLoading, error, refetch } = useTrainingData()
  if (isLoading) return <p className="today-state body-md muted">Cargando...</p>
  if (!state) {
    return (
      <section className="today-state card elev-1">
        <p className="body-md text-error-text">{(error as Error | null)?.message ?? 'No se pudo cargar el estado.'}</p>
        <button type="button" className="btn-secondary min-h-[44px]" onClick={() => void refetch()}>Reintentar</button>
      </section>
    )
  }
  if (state.status === 'NO_TEST') {
    return <section className="today-state card elev-1"><p className="body-md muted">Primero haz el test inicial.</p></section>
  }
  if (state.status === 'MAINTENANCE' || !workout || !state.levelId || !state.workoutId) {
    return <section className="today-state card elev-success"><p className="label-sm text-success-text">Mantenimiento</p><h2 className="headline-lg mt-2">Programa completado</h2></section>
  }
  const levelData = level ?? getLevel(state.levelId)
  const workoutIndex = levelData.workouts.findIndex((item) => item.id === workout.id)
  const total = levelData.workouts.length
  const position = workoutIndex >= 0 ? workoutIndex + 1 : 1
  return <TodayWorkout key={workout.id} workout={workout} levelId={state.levelId} levelLabel={level ? `Nivel ${level.order}` : state.levelId} today={today} sessionPosition={position} sessionTotal={total} />
}

function TodayWorkout(props: {
  workout: Workout
  levelId: string
  levelLabel: string
  today: string
  sessionPosition: number
  sessionTotal: number
}) {
  const { workout, levelId, levelLabel, today, sessionPosition, sessionTotal } = props
  const saveSession = useSaveSession()
  const saveDraft = useSaveDraft()
  const navigate = useNavigate()
  const [completed, setCompleted] = useState<number[]>([])
  const [amrap, setAmrap] = useState('')
  const [restRemaining, setRestRemaining] = useState<number>(workout.rest_seconds)
  const [restRunning, setRestRunning] = useState(false)
  const [restFinished, setRestFinished] = useState(false)
  const [draftReady, setDraftReady] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null)

  useEffect(() => {
    let active = true
    void trainingRepository.getDraft().then((draft) => {
      if (!active) return
      if (draft && draft.workoutId === workout.id) {
        setCompleted(draft.completedSets)
        setAmrap(draft.amrapReps === null ? '' : String(draft.amrapReps))
      }
      setDraftReady(true)
    })
    return () => { active = false }
  }, [workout.id])

  useEffect(() => {
    if (!draftReady) return
    void saveDraft.mutateAsync({
      workoutId: workout.id,
      startedOn: today,
      completedSets: completed,
      amrapReps: amrap === '' ? null : Number(amrap),
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [amrap, completed, draftReady, workout.id, today])

  useEffect(() => {
    if (!restRunning || restRemaining <= 0) return
    const id = window.setTimeout(() => {
      setRestRemaining((v) => {
        if (v <= 1) {
          setRestRunning(false)
          setRestFinished(true)
          if (wakeLockRef.current) {
            void wakeLockRef.current.release().catch(() => {})
            wakeLockRef.current = null
          }
          if (soundEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            navigator.vibrate([120, 60, 120])
          }
          return 0
        }
        return v - 1
      })
    }, 1000)
    return () => window.clearTimeout(id)
  }, [restRemaining, restRunning, soundEnabled])

  const fixedSets = useMemo(() => workout.sets.filter((s) => s.type === 'fixed'), [workout])
  const amrapSet = useMemo(() => workout.sets.find((s) => s.type === 'amrap') ?? null, [workout])
  const nextFixed = fixedSets.find((setDef) => !completed.includes(setDef.n))

  const allFixedDone = fixedSets.every((s) => completed.includes(s.n))
  const amrapValue = amrap === '' ? null : Number(amrap)
  const amrapValid = amrapValue !== null && Number.isInteger(amrapValue) && amrapValue >= 0
  const canSaveComplete = allFixedDone && amrapValid && (amrapValue ?? 0) >= (amrapSet?.min_reps ?? 0)
  const restTotal = workout.rest_seconds
  const restProgress = ((restTotal - restRemaining) / restTotal) * 100
  const restWarning = restRunning && restRemaining > 0 && restRemaining <= 10

  function toggleSet(setNumber: number) {
    setCompleted((prev) => {
      const next = prev.includes(setNumber) ? prev.filter((n) => n !== setNumber) : [...prev, setNumber]
      return next.sort((a, b) => a - b)
    })
  }

  async function startRest() {
    setRestRemaining(restTotal)
    setRestFinished(false)
    setRestRunning(true)
    try {
      if ('wakeLock' in navigator) {
        const lock = await (navigator as Navigator & { wakeLock: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> } }).wakeLock.request('screen')
        wakeLockRef.current = lock
      }
    } catch {
      // opcional
    }
  }

  function skipRest() {
    setRestRunning(false)
    setRestRemaining(0)
    setRestFinished(true)
    if (wakeLockRef.current) {
      void wakeLockRef.current.release().catch(() => {})
      wakeLockRef.current = null
    }
  }

  async function finishSession(asFailed: boolean) {
    const sets: SetLog[] = []
    for (const setDef of workout.sets) {
      if (setDef.type === 'fixed') {
        if (completed.includes(setDef.n)) sets.push({ setNumber: setDef.n, repsDone: setDef.reps ?? 0 })
      } else if (amrapValid && amrapValue !== null) {
        sets.push({ setNumber: setDef.n, repsDone: amrapValue })
      }
    }

    if (asFailed) {
      const ok = window.confirm('Se guardará la sesión como no superada y tendrás que repetirla entera. ¿Continuar?')
      if (!ok) return
    }

    const result = await saveSession.mutateAsync({ date: today, workoutId: workout.id, sets })
    navigate('/resultado', { state: { result, sets, date: today, workoutId: workout.id, levelId } })
  }

  const primaryActionLabel = canSaveComplete
    ? 'Terminar sesión'
    : nextFixed
      ? `Serie ${nextFixed.n} hecha (${nextFixed.reps})`
      : amrapSet
        ? 'Terminar sesión'
        : 'Terminar sesión'

  function handlePrimaryAction() {
    if (canSaveComplete) {
      void finishSession(false)
      return
    }
    if (nextFixed) {
      toggleSet(nextFixed.n)
      void startRest()
      return
    }
    void finishSession(!canSaveComplete)
  }

  const timerLabel = restFinished || (restRemaining === 0 && !restRunning)
    ? 'Listo · Siguiente serie'
    : restRunning
      ? 'Descanso'
      : 'Pausa'

  return (
    <div className="flex min-h-[calc(100vh-40px)] flex-col">
      <AppHeader
        sticky
        subtitle={`${levelLabel} · Sesión ${sessionPosition}/${sessionTotal}`}
        contextActions={<Link className="app-header-menu-item" to="/inicio">Volver a Hoy</Link>}
      >
        <button
          type="button"
          className="app-header-icon-action"
          aria-label={soundEnabled ? 'Silenciar aviso' : 'Activar aviso'}
          aria-pressed={soundEnabled}
          onClick={() => setSoundEnabled((v) => !v)}
        >
          {soundEnabled ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9v6h3l4 4V5L7 9H4Z" stroke="currentColor" strokeWidth="1.8"/><path d="M16 9a3 3 0 010 6M19 6a7 7 0 010 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9v6h3l4 4V5L7 9H4Z" stroke="currentColor" strokeWidth="1.8"/><path d="M16 9l5 5M21 9l-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
          )}
        </button>
      </AppHeader>

      <main className="today-main">
        <section className="today-timer card elev-2" aria-label="Temporizador de descanso">
          <div className="flex items-center justify-between gap-2">
            <p className="label-sm text-accent">Descanso entre series</p>
            <p className="label-sm num muted">Objetivo: {formatClock(restTotal)}</p>
          </div>
          <div className="flex items-center justify-between gap-4">
            <p className={restWarning ? 'mono-timer num text-warning-text' : restFinished ? 'mono-timer num text-success-text' : 'mono-timer num text-on-surface'}>
                {formatClock(restRemaining)}
            </p>
            <button type="button" className="today-skip" onClick={skipRest}>Saltar</button>
          </div>
          <div className="timer-track mt-0" aria-hidden="true">
            <div className="timer-fill" style={{ width: `${restProgress}%`, background: restWarning ? '#F59E0B' : restFinished ? '#22C55E' : '#FF5A1F' }} />
          </div>
          <p className="label-sm muted" aria-live="polite" style={{ color: restWarning ? '#FBBF24' : restFinished ? '#4ADE80' : undefined }}>{timerLabel}</p>
        </section>

        <section className="today-sets" aria-label="Series de la sesión">
          {fixedSets.map((setDef) => {
            const done = completed.includes(setDef.n)
            const current = !done && nextFixed?.n === setDef.n
            return (
              <button
                key={setDef.n}
                type="button"
                className={['set-row focus-ring today-set-row', done ? 'set-row-done' : current ? 'elev-2 today-set-current' : 'elev-1 set-row-pending'].join(' ')}
                onClick={() => toggleSet(setDef.n)}
                aria-pressed={done}
                aria-label={`Serie ${setDef.n}, ${setDef.reps} repeticiones${done ? ', completada' : current ? ', actual' : ', pendiente'}`}
              >
                {current ? (
                <>
                  <span className="today-current-label">
                    <span className="label-sm text-accent">Siguiente serie · {setDef.n} de {fixedSets.length}</span>
                    <span className="headline-md text-on-surface">Serie fija</span>
                  </span>
                  <span className="set-reps-hero num">{setDef.reps}</span>
                </>
                ) : (
                <>
                  <span className="today-set-label">
                    {done ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    ) : null}
                    <span className={done ? 'body-md text-outline' : 'body-md text-on-surface-variant'}>
                      {done ? `Serie ${setDef.n} · Hecha` : `Serie ${setDef.n}`}
                    </span>
                  </span>
                  <span className={done ? 'set-reps-lg num set-reps-done' : 'set-reps-lg num text-on-surface'}>
                    {setDef.reps}
                  </span>
                </>
                )}
              </button>
            )
          })}

          {amrapSet && (
            <div className="today-amrap">
              <div className="today-amrap-info">
                <span className="label-sm text-accent">Serie final · Al máximo</span>
                <span className="body-md text-on-surface-variant">Mínimo objetivo: <span className="num">{amrapSet.min_reps}</span></span>
              </div>
              <div className="today-amrap-controls">
                <button
                type="button"
                className="today-amrap-button focus-ring"
                aria-label="Restar repetición"
                onClick={() => setAmrap(String(Math.max(0, (amrapValue ?? 0) - 1)))}
                >
                −
                </button>
                <span className="stat-lg num text-accent" aria-live="polite">{amrapValue ?? 0}</span>
                <button
                type="button"
                className="today-amrap-button focus-ring"
                aria-label="Sumar repetición"
                onClick={() => setAmrap(String((amrapValue ?? 0) + 1))}
                >
                +
                </button>
              </div>
              {amrapValid && amrapValue !== null && amrapValue < (amrapSet.min_reps ?? 0) && (
                <p className="body-md today-amrap-warning">Por debajo del mínimo. Si guardas, la sesión contará como no superada.</p>
              )}
            </div>
          )}
        </section>
      </main>

      <footer className="today-dock sticky bottom-0 border-t border-outline-variant bg-surface px-4 pt-3 pb-4">
        <button type="button" className="btn-primary elev-3 label-lg min-h-[60px]" disabled={saveSession.isPending} onClick={handlePrimaryAction}>
          {saveSession.isPending ? 'Guardando...' : (
            <>
              {canSaveComplete ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : null}
              {primaryActionLabel}
            </>
          )}
        </button>
      </footer>
    </div>
  )
}
