import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { config, useSaveDraft, useSaveSession, useTrainingData } from '../app/hooks'
import { trainingRepository } from '../data/local/localStorageRepository'
import { getLevel } from '../domain/program/program'
import type { SetLog } from '../domain/progression/types'
import type { Workout } from '../domain/program/types'
import { formatLocalDate } from '../lib/date'

function formatSeconds(total: number): string {
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function TodayPage() {
  const { state, workout, level, today, isLoading } = useTrainingData()
  if (isLoading) return <p className="muted">Cargando...</p>
  if (state.status === 'NO_TEST') {
    return (
      <section className="card card-raised">
        <p className="eyebrow">Antes de empezar</p>
        <h2 className="page-title">Haz el test inicial</h2>
        <p className="muted">Necesitamos tu máximo de flexiones para asignarte el nivel correcto.</p>
        <div className="actions"><Link className="button primary" to="/test">Ir al test</Link></div>
      </section>
    )
  }
  if (state.status === 'MAINTENANCE' || !workout || !state.levelId || !state.workoutId) {
    return (
      <section className="card card-raised card-glow">
        <p className="eyebrow">Completado</p>
        <h2 className="page-title">Programa completado</h2>
        <p className="muted">Has llegado al mantenimiento. Buen trabajo.</p>
        <div className="actions"><Link className="button secondary" to="/historial">Ver historial</Link></div>
      </section>
    )
  }

  const levelData = getLevel(state.levelId)
  const workoutIndex = levelData.workouts.findIndex((item) => item.id === workout.id)
  const total = levelData.workouts.length
  const position = workoutIndex >= 0 ? workoutIndex + 1 : 1

  return <TodayWorkout key={workout.id} workout={workout} levelId={state.levelId} levelLabel={level?.label ?? state.levelId} attempt={state.attempt} availableFrom={state.availableFrom} canTrainToday={state.canTrainToday} today={today} sessionPosition={position} sessionTotal={total} />
}

function TodayWorkout(props: {
  workout: Workout
  levelId: string
  levelLabel: string
  attempt: number
  availableFrom: string | null
  canTrainToday: boolean
  today: string
  sessionPosition: number
  sessionTotal: number
}) {
  const { workout, levelId, levelLabel, attempt, availableFrom, canTrainToday, today, sessionPosition, sessionTotal } = props
  const saveSession = useSaveSession()
  const saveDraft = useSaveDraft()
  const navigate = useNavigate()
  const [completed, setCompleted] = useState<number[]>([])
  const [amrap, setAmrap] = useState('')
  const [restRemaining, setRestRemaining] = useState<number | null>(null)
  const [restRunning, setRestRunning] = useState(false)
  const [draftReady, setDraftReady] = useState(false)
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
    if (!restRunning || restRemaining === null || restRemaining <= 0) return
    const id = window.setTimeout(() => {
      setRestRemaining((v) => {
        if (v === null) return null
        if (v <= 1) {
          setRestRunning(false)
          if (wakeLockRef.current) {
            void wakeLockRef.current.release().catch(() => {})
            wakeLockRef.current = null
          }
          return 0
        }
        return v - 1
      })
    }, 1000)
    return () => window.clearTimeout(id)
  }, [restRemaining, restRunning])

  const fixedSets = useMemo(() => workout.sets.filter((s) => s.type === 'fixed'), [workout])
  const amrapSet = useMemo(() => workout.sets.find((s) => s.type === 'amrap') ?? null, [workout])
  const nextFixed = fixedSets.find((setDef) => !completed.includes(setDef.n))

  const blocked = !canTrainToday
  const allFixedDone = fixedSets.every((s) => completed.includes(s.n))
  const amrapValue = amrap === '' ? null : Number(amrap)
  const amrapValid = amrapValue !== null && Number.isInteger(amrapValue) && amrapValue >= 0
  const canSaveComplete = allFixedDone && amrapValid && (amrapValue ?? 0) >= (amrapSet?.min_reps ?? 0)
  const progress = (completed.length / fixedSets.length) * 100

  function toggleSet(setNumber: number) {
    setCompleted((prev) => {
      const next = prev.includes(setNumber) ? prev.filter((n) => n !== setNumber) : [...prev, setNumber]
      return next.sort((a, b) => a - b)
    })
  }

  async function startRest() {
    setRestRemaining(workout.rest_seconds)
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

  function resetRest() {
    setRestRunning(false)
    setRestRemaining(workout.rest_seconds)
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

  const restTotal = workout.rest_seconds
  const shownRest = restRemaining ?? restTotal
  const ringRadius = 58
  const ringCircumference = 2 * Math.PI * ringRadius
  const ringOffset = ringCircumference * (1 - shownRest / restTotal)

  return (
    <section className="stack">
      <div className="card card-raised">
        <p className="eyebrow">{levelLabel} · intento {attempt}</p>
        <h2 className="page-title">{workout.id}</h2>
        <p className="muted">Sesión {sessionPosition} de {sessionTotal} en este nivel</p>
        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="progress-meta">
          <span><span className="num text-text font-semibold">{completed.length}</span> / <span className="num">{fixedSets.length}</span> series fijas</span>
          <span className="num">{workout.planned_reps_min} reps mín.</span>
        </div>
        {blocked && availableFrom && config.allowTrainBeforeAvailableFrom && (
          <p className="notice warning">Tu próxima fecha recomendada es {formatLocalDate(availableFrom)}. Puedes entrenar hoy, pero es mejor respetar el descanso.</p>
        )}
      </div>

      <div className="card">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Sesión en curso</p>
            <h3 className="section-title">Series</h3>
          </div>
          <p className="small muted"><span className="num text-text font-semibold">{workout.rest_seconds}s</span> descanso</p>
        </div>
        <p className="muted small mt">Toca una serie cuando la completes.</p>
        <div className="sets">
          {fixedSets.map((setDef) => {
            const done = completed.includes(setDef.n)
            const current = !done && nextFixed?.n === setDef.n
            return (
              <button
                key={setDef.n}
                type="button"
                className={['set-row', done ? 'done' : '', current ? 'current' : ''].filter(Boolean).join(' ')}
                onClick={() => toggleSet(setDef.n)}
                aria-pressed={done}
                aria-label={`Serie ${setDef.n}, ${setDef.reps} repeticiones${done ? ', completada' : current ? ', actual' : ', pendiente'}`}
              >
                <span className={['set-check', done ? 'set-check-done' : ''].join(' ').trim()}>{done ? '✓' : setDef.n}</span>
                <span className="set-main">
                  <span className="set-title">Serie {setDef.n}</span>
                  <span className="set-sub">{done ? 'Completada' : current ? 'Toca ahora' : 'Pendiente'}</span>
                </span>
                <span className="set-reps">{setDef.reps}</span>
              </button>
            )
          })}
          {amrapSet && (
            <div className={['set-row amrap', allFixedDone ? 'current' : ''].filter(Boolean).join(' ')}>
              <span className="set-check set-check-max">MAX</span>
              <div className="set-main">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="set-title">Serie {amrapSet.n} · al máximo</span>
                  {allFixedDone && <span className="set-badge">Toca ahora</span>}
                </div>
                <span className="set-sub">Haz todas las que puedas. Mínimo <span className="num font-semibold text-text">{amrapSet.min_reps}</span>.</span>
              </div>
              <span className="set-reps">{amrapSet.min_reps}+</span>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <p className="eyebrow">Recuperación</p>
        <h3 className="section-title">Descanso entre series</h3>
        <div className="timer">
          <div className="timer-ring-wrap" aria-hidden="true">
            <svg className="timer-ring" width="168" height="168" viewBox="0 0 140 140">
              <circle className="timer-ring-track" cx="70" cy="70" r={ringRadius} fill="none" strokeWidth="10" />
              <circle
                className={restRemaining === 0 ? 'timer-ring-fill timer-ring-done' : 'timer-ring-fill'}
                cx="70"
                cy="70"
                r={ringRadius}
                fill="none"
                strokeWidth="10"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <div className="timer-center">
              <div className="timer-value">{formatSeconds(shownRest)}</div>
              <div className="timer-label">{restRemaining === 0 ? 'Listo' : restRunning ? 'Descansa' : 'Pausa'}</div>
            </div>
          </div>
          <div className="timer-controls">
            <p className="muted small">Cuando termines una serie, inicia el descanso. La pantalla intentará mantenerse encendida.</p>
            <button className="button secondary w-full" type="button" onClick={() => void startRest()}>Iniciar {workout.rest_seconds}s</button>
            <button className="button ghost w-full" type="button" onClick={resetRest}>Reiniciar</button>
          </div>
        </div>
        {restRemaining === 0 && <p className="notice success">Descanso terminado. A por la siguiente.</p>}
      </div>

      {amrapSet && (
        <div className="card">
          <p className="eyebrow">Última serie</p>
          <h3 className="section-title">Registra tu máximo</h3>
          <label className="field">
            <span>¿Cuántas repeticiones has hecho al máximo?</span>
            <input className="input" type="number" min={0} inputMode="numeric" value={amrap} onChange={(e) => setAmrap(e.target.value)} placeholder={`Mínimo ${amrapSet.min_reps}`} />
          </label>
          {amrapValid && amrapValue !== null && amrapValue < (amrapSet.min_reps ?? 0) && (
            <p className="notice warning">Por debajo del mínimo (<span className="num">{amrapSet.min_reps}</span>). Si guardas así, la sesión contará como no superada.</p>
          )}
          {amrapValid && amrapValue !== null && amrapValue >= (amrapSet.min_reps ?? 0) && (
            <p className="notice success">Objetivo cumplido. Puedes guardar la sesión.</p>
          )}
        </div>
      )}

      <div className="card">
        <button className="button primary" type="button" disabled={saveSession.isPending} onClick={() => void finishSession(!canSaveComplete)}>
          {saveSession.isPending ? 'Guardando...' : (canSaveComplete ? 'Guardar sesión superada' : 'Guardar sesión como no superada')}
        </button>
        {!canSaveComplete && <p className="muted small mt">Si no completas todas las series o no llegas al mínimo, se guardará como no superada y repetirás esta sesión.</p>}
      </div>
    </section>
  )
}
