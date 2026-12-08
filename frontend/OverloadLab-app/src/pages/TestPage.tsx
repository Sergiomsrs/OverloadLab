import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useSaveTest, useTrainingData } from '../app/hooks'
import { getLevels, levelForReps } from '../domain/program/program'

export function TestPage() {
  const { today } = useTrainingData()
  const saveTest = useSaveTest()
  const navigate = useNavigate()
  const [reps, setReps] = useState(0)
  const [error, setError] = useState('')

  const level = levelForReps(reps)
  const levels = getLevels()
  const range = level.test_max === null
    ? `${level.test_min}+`
    : `${level.test_min}–${level.test_max}`
  const restSeconds = level.workouts[0]?.rest_seconds ?? 60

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
    <div className="test-page">
      <header className="test-header">
        <div className="test-brand">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 9v6m3-9v12m12-12v12m3-9v6M6 12h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="headline-md">Rutina</span>
        </div>
        <span className="label-sm text-outline">Paso 1 de 1</span>
      </header>

      <main className="test-main">
        <section className="test-intro">
          <h1 className="headline-lg text-on-surface">Test inicial</h1>
          <p className="body-md muted">
            Haz todas las flexiones seguidas que puedas con buena técnica y registra tu máximo.
          </p>
        </section>

        <section className="test-counter card elev-1 p-6" aria-label="Selector de repeticiones máximas">
          <span className="label-sm text-outline">Máximo de flexiones</span>
          <div className="test-stepper">
            <button
              type="button"
              className="stepper-btn focus-ring"
              aria-label="Restar una repetición"
              onClick={() => setReps((value) => Math.max(0, value - 1))}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <span className="display-hero num text-on-surface" aria-live="polite">{reps}</span>
            <button
              type="button"
              className="stepper-btn focus-ring"
              aria-label="Sumar una repetición"
              onClick={() => setReps((value) => value + 1)}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 5v14m-7-7h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <span className="body-md muted">flexiones seguidas</span>
        </section>

        <section aria-label="Nivel asignado">
          <article className="test-level-card card elev-2">
            <header className="flex items-center justify-between gap-2">
              <span className="label-sm text-accent">Nivel asignado</span>
              <span className="label-sm num text-on-surface-variant">Rango {range}</span>
            </header>
            <h2 className="headline-md text-on-surface">Nivel {level.order} de {levels.length}</h2>
            <p className="body-md muted">
              Ciclo de {level.sessions_per_cycle} sesiones · Descanso de {restSeconds} s entre series.
            </p>
          </article>
        </section>

        {error && <p className="body-md text-error-text" role="alert">{error}</p>}
      </main>

      <footer className="test-dock sticky bottom-0 -mx-4 border-t border-outline-variant bg-surface px-4 pt-3 pb-4">
        <button
          type="button"
          className="btn-primary elev-3 label-lg"
          disabled={saveTest.isPending}
          onClick={() => void onSubmit()}
        >
          {saveTest.isPending ? 'Guardando...' : (
            <>
              Empezar en Nivel {level.order}
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </>
          )}
        </button>
      </footer>
    </div>
  )
}
