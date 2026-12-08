import { useTrainingData } from '../app/hooks'
import { formatLocalDate } from '../lib/date'

export function HistoryPage() {
  const { events, isLoading } = useTrainingData()
  if (isLoading) return <p className="muted">Cargando...</p>

  const ordered = [...events].reverse()

  return (
    <section className="stack">
      <div className="card">
        <p className="eyebrow">Historial</p>
        <h2 className="page-title">Tu actividad</h2>
        {ordered.length === 0 && <p className="muted mt">Todavía no hay registros.</p>}
        <div className="history">
          {ordered.map((event) => (
            <div key={event.id} className="history-item">
              <div>
                <div className="history-title">
                  {event.kind === 'test'
                    ? <>Test: <span className="num">{event.reps}</span> reps</>
                    : <><span className="num">{event.workoutId}</span> · {event.passed ? 'Superada' : 'Fallida'}</>}
                </div>
                <div className="muted small">
                  {formatLocalDate(event.date)}
                  {event.kind === 'test' ? ` · nivel ${event.assignedLevelId}` : ` · ${event.sets.length} series registradas`}
                </div>
              </div>
              <span className={event.kind === 'test' ? 'pill' : event.passed ? 'pill ok' : 'pill bad'}>
                {event.kind === 'test' ? 'TEST' : event.passed ? 'OK' : 'NO'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
