import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useSaveTest, useTrainingData } from '../app/hooks'
import { levelForReps } from '../domain/program/program'

export function TestPage() {
  const { today } = useTrainingData()
  const saveTest = useSaveTest()
  const navigate = useNavigate()
  const [reps, setReps] = useState('')
  const [error, setError] = useState('')

  const parsed = Number(reps)
  const preview = reps !== '' && Number.isInteger(parsed) && parsed >= 0 ? levelForReps(parsed) : null

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!Number.isInteger(parsed) || parsed < 0) {
      setError('Introduce un número entero de repeticiones (0 o más).')
      return
    }
    setError('')
    await saveTest.mutateAsync({ date: today, reps: parsed })
    navigate('/hoy')
  }

  return (
    <section className="stack">
      <div className="card card-raised">
        <p className="eyebrow">Test inicial</p>
        <h2 className="page-title">¿Cuántas flexiones seguidas puedes hacer?</h2>
        <p className="muted">Hazlas con buena forma, sin parar. Si repites el test, tu progreso se reinicia al nivel asignado.</p>
        <form className="stack" onSubmit={onSubmit}>
          <label className="field">
            <span>Repeticiones máximas</span>
            <input
              className="input"
              type="number"
              min={0}
              inputMode="numeric"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              placeholder="Ej. 12"
              required
            />
          </label>
          {preview && <p className="notice success">Nivel asignado: <strong>{preview.label}</strong> <span className="num">({preview.id})</span></p>}
          {error && <p className="notice danger">{error}</p>}
          <button className="button primary" type="submit" disabled={saveTest.isPending}>
            {saveTest.isPending ? 'Guardando...' : 'Guardar test'}
          </button>
        </form>
      </div>
    </section>
  )
}
