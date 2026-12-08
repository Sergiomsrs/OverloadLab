import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { useSaveDraft, useSaveSession, useTrainingData } from '../app/hooks'
import { trainingRepository } from '../data/local/localStorageRepository'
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
  const { state, workout, level, today, isLoading } = useTrainingData()
  if (isLoading) return <p className="body-md muted">Cargando...</p>
  if (state.status === 'NO_TEST') {
    return <section className="card elev-1"><p className="body-md muted">Primero haz el test inicial.</p></section>
  }
  if (state.status === 'MAINTENANCE' || !workout || !state.levelId || !state.workoutId) {
    return <section className="card elev-success"><p className="label-sm text-success-text">Mantenimiento</p><h2 className="headline-lg mt-2">Programa completado</h2></section>
  }
  const levelData = getLevel(state.levelId)
  const workoutIndex = levelData.workouts.findIndex((item) => item.id === workout.id)
  const total = levelData.workouts.length
  const position = workoutIndex >= 0 ? workoutIndex + 1 : 1
  return <TodayWorkout key={workout.id} workout={workout} levelId={state.levelId} levelLabel={level?.label ?? state.levelId} today={today} sessionPosition={position} sessionTotal={total} />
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

    await saveSession.mutateAsync({ date: today, workoutId: workout.id, levelId, sets })
    navigate('/resultado')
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
      <header className="sticky top-0 z-10 -mx-4 mb-4 border-b border-outline-variant bg-surface/95 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <button type="button" className="btn-ghost min-h-[44px] px-0" onClick={() => navigate('/')}>Salir</button>
          <p className="label-sm num text-on-surface-variant text-center">{levelLabel} · Sesión {sessionPosition}/{sessionTotal}</p>
          <button
            type="button"
            className="btn-icon"
            aria-label={soundEnabled ? 'Silenciar aviso' : 'Activar aviso'}
            aria-pressed={!soundEnabled}
            onClick={() => setSoundEnabled((v) => !v)}
          >
            {soundEnabled ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9v6h3l4 4V5L7 9H4Z" stroke="currentColor" strokeWidth="1.8"/><path d="M16 9a3 3 0 010 6M19 6a7 7 0 010 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9v6h3l4 4V5L7 9H4Z" stroke="currentColor" strokeWidth="1.8"/><path d="M16 9l5 5M21 9l-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
            )}
          </button>
        </div>
      </header>

      <main className="stack flex-1 pb-28">
        <section className="card elev-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="label-sm text-accent">Descanso</p>
              <p className={restWarning ? 'mono-timer num mt-2 text-warning-text' : restFinished ? 'mono-timer num mt-2 text-success-text' : 'mono-timer num mt-2 text-on-surface'}>
                {formatClock(restRemaining)}
              </p>
            </div>
            <button type="button" className="btn-ghost min-h-[44px]" onClick={skipRest}>Saltar</button>
          </div>
          <div className="timer-track" aria-hidden="true">
            <div className="timer-fill" style={{ width: `${restProgress}%`, background: restWarning ? '#F59E0B' : restFinished ? '#22C55E' : '#FF5A1F' }} />
          </div>
          <p className="body-md mt-3" style={{ color: restWarning ? '#FBBF24' : restFinished ? '#4ADE80' : '#94A3B8' }}>{timerLabel}</p>
        </section>

        <section className="stack">
          <div className="flex items-end justify-between gap-4 px-1">
            <div>
              <p className="label-sm text-on-surface-variant">Sesión en curso</p>
              <h2 className="headline-md text-on-surface mt-1">Series</h2>
            </div>
            <p className="body-md muted"><span className="num text-on-surface">{completed.length}</span>/<span className="num">{fixedSets.length}</span></p>
          </div>

          {fixedSets.map((setDef) => {
            const done = completed.includes(setDef.n)
            const current = !done && nextFixed?.n === setDef.n
            return (
              <button
                key={setDef.n}
                type="button"
                className={['set-row focus-ring', done ? 'set-row-done' : current ? 'elev-2' : 'elev-1 set-row-pending'].join(' ')}
                onClick={() => toggleSet(setDef.n)}
                aria-pressed={done}
                aria-label={`Serie ${setDef.n}, ${setDef.reps} repeticiones${done ? ', completada' : current ? ', actual' : ', pendiente'}`}
              >
                <span className={['set-check', done ? 'set-check-done' : current ? 'set-check-current' : ''].join(' ').trim()}>
                  {done ? '✓' : setDef.n}
                </span>
                <div className="min-w-0 flex-1">
                  {current && <p className="label-sm text-accent mb-1">Siguiente serie · {setDef.n} de {fixedSets.length}</p>}
                  <p className={done ? 'body-md text-outline' : 'body-md text-on-surface'}>{done ? `Serie ${setDef.n} hecha` : `Serie ${setDef.n}`}</p>
                </div>
                <span className={done ? 'set-reps-lg num set-reps-done' : current ? 'set-reps-hero num' : 'set-reps-lg num'}>
                  {setDef.reps}
                </span>
              </button>
            )
          })}

          {amrapSet && (
            <div className={['rounded-[16px] p-4 border border-dashed', allFixedDone ? 'elev-2' : 'elev-1'].join(' ')} style={{ borderColor: allFixedDone ? 'rgba(255,90,31,0.55)' : 'rgba(255,90,31,0.55)' }}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="label-sm text-accent">Serie final al máximo</p>
                  <p className="headline-md text-on-surface mt-1">Mínimo objetivo <span className="num">{amrapSet.min_reps}</span></p>
                </div>
                <span className="stat-lg num text-on-surface">{amrapSet.min_reps}+</span>
              </div>
              <div className="mt-4 flex items-center justify-between gap-4">
                <button type="button" className="stepper-btn focus-ring" style={{ width: 52, height: 52 }} aria-label="Restar repetición" onClick={() => setAmrap(String(Math.max(0, (amrapValue ?? 0) - 1)))}>−</button>
                <div className="text-center">
                  <div className="stat-lg num text-on-surface">{amrapValue ?? 0}</div>
                  <p className="label-sm text-on-surface-variant mt-1">repeticiones</p>
                </div>
                <button type="button" className="stepper-btn focus-ring" style={{ width: 52, height: 52 }} aria-label="Sumar repetición" onClick={() => setAmrap(String((amrapValue ?? 0) + 1))}>+</button>
              </div>
              {amrapValid && amrapValue !== null && amrapValue < (amrapSet.min_reps ?? 0) && (
                <p className="body-md mt-4 text-warning-text">Por debajo del mínimo. Si guardas, la sesión contará como no superada.</p>
              )}
            </div>
          )}
        </section>
      </main>

      <div className="sticky bottom-0 -mx-4 border-t border-outline-variant bg-surface/95 px-4 pt-3 pb-4">
        <button type="button" className="btn-primary elev-3 label-lg min-h-[60px]" disabled={saveSession.isPending} onClick={handlePrimaryAction}>
          {saveSession.isPending ? 'Guardando...' : primaryActionLabel}
        </button>
      </div>
    </div>
  )
}
