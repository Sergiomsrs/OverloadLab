import { Link } from 'react-router'
import { useTrainingData } from '../app/hooks'
import { formatLocalDate } from '../lib/date'

export function ResultPage() {
  const { state, workout, level, events } = useTrainingData()
  const last = [...events].reverse().find((e) => e.kind === 'session')

  if (!last || last.kind !== 'session') {
    return (
      <section className="card">
        <h2 className="page-title">Sin resultado reciente</h2>
        <div className="actions"><Link className="button primary" to="/">Ir al inicio</Link></div>
      </section>
    )
  }

  return (
    <section className="stack">
      <div className={last.passed ? 'card card-raised success-card' : 'card card-raised danger-card'}>
        <div className={last.passed ? 'result-mark result-mark-success' : 'result-mark result-mark-fail'} aria-hidden="true">
          {last.passed ? '✓' : '!'}
        </div>
        <p className="eyebrow">Resultado</p>
        <h2 className="page-title">{last.passed ? 'Sesión superada' : 'Sesión no superada'}</h2>
        <p className="muted">
          <span className="num text-text font-semibold">{last.workoutId}</span> · {last.passed ? 'Has completado el objetivo. Descansa y sigue.' : 'No pasa nada. La repetirás en la próxima fecha disponible.'}
        </p>
      </div>

      <div className="card">
        <p className="eyebrow">Siguiente paso</p>
        <h3 className="section-title">Lo que viene</h3>
        {state.status === 'MAINTENANCE' ? (
          <p className="muted mt">Has completado el programa. Entra en mantenimiento.</p>
        ) : (
          <ul className="meta-list">
            <li><span>Siguiente sesión</span><strong className="num">{workout?.id ?? '-'}</strong></li>
            <li><span>Nivel</span><strong>{level?.label ?? '-'}</strong></li>
            <li><span>Intento</span><strong className="num">{state.attempt}</strong></li>
            <li><span>Disponible desde</span><strong>{state.availableFrom ? formatLocalDate(state.availableFrom) : 'Ya'}</strong></li>
          </ul>
        )}
        <div className="actions">
          <Link className="button primary" to="/">Ir al inicio</Link>
          <Link className="button secondary" to="/historial">Ver historial</Link>
        </div>
      </div>
    </section>
  )
}
