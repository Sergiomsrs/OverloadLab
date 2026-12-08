import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useSaveTest, useTrainingData } from '../app/hooks'
import { levelForReps } from '../domain/program/program'

export function TestPage() {
  const { today } = useTrainingData()
  const saveTest = useSaveTest()
  const navigate = useNavigate()
  const [reps, setReps] = useState(0)
  const [error, setError] = useState('')

  const level = levelForReps(reps)

  async function onSubmit() {
    if (!Number.isInteger(reps) || reps < 0) {
      setError('Introduce un número entero de repeticiones (0 o más).')
      return
    }
    setError('')
    await saveTest.mutateAsync({ date: today, reps })
    navigate('/hoy')
  }

  return (
    <div className="flex min-h-[calc(100vh-40px)] flex-col">
      <header className="topbar-min">
        <div>
          <p className="eyebrow">Rutina</p>
          <h1 className="headline-lg text-on-surface">Test inicial</h1>
        </div>
        <p className="label-sm text-on-surface-variant pt-1">Paso 1 de 1</p>
      </header>

      <main className="stack flex-1">
        <section className="card elev-1">
          <p className="label-sm text-on-surface-variant mb-4">Repeticiones máximas</p>
          <div className="flex items-center justify-between gap-4">
            <button type="button" className="stepper-btn focus-ring" aria-label="Restar una repetición" onClick={() => setReps((v) => Math.max(0, v - 1))}>−</button>
            <div className="text-center">
              <div className="display-hero num text-on-surface">{reps}</div>
              <p className="body-md muted mt-2">flexiones seguidas</p>
            </div>
            <button type="button" className="stepper-btn focus-ring" aria-label="Sumar una repetición" onClick={() => setReps((v) => v + 1)}>+</button>
          </div>
        </section>

        <section className="card elev-2">
          <p className="label-sm text-accent mb-3">Nivel asignado</p>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="headline-lg text-on-surface">{level.label}</p>
              <p className="body-md muted mt-1">Rango {level.test_min}–{level.test_max ?? '+'} reps</p>
            </div>
            <p className="stat-lg num text-primary">{level.id}</p>
          </div>
          <div className="divider my-4" />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="label-sm text-on-surface-variant">Sesiones</p>
              <p className="headline-md num text-on-surface mt-1">{level.sessions_per_cycle} por ciclo</p>
            </div>
            <div>
              <p className="label-sm text-on-surface-variant">Descanso</p>
              <p className="headline-md num text-on-surface mt-1">{level.workouts[0]?.rest_seconds ?? 60}s entre series</p>
            </div>
          </div>
        </section>

        {error && <p className="body-md text-error-text">{error}</p>}
      </main>

      <div className="pt-6">
        <button type="button" className="btn-primary elev-3 label-lg" disabled={saveTest.isPending} onClick={() => void onSubmit()}>
          {saveTest.isPending ? 'Guardando...' : `Empezar en ${level.label}`}
        </button>
      </div>
    </div>
  )
}
