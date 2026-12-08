import { Link } from 'react-router'
import { useTrainingData } from '../app/hooks'
import { getLevel } from '../domain/program/program'
import { formatLocalDate } from '../lib/date'

export function HomePage() {
  const { state, level, workout, isLoading } = useTrainingData()

  if (isLoading) return <p className="muted">Cargando...</p>

  if (state.status === 'NO_TEST') {
    return (
      <section className="home-page">
        <div className="home-intro">
          <p className="eyebrow">EL PRIMER PASO</p>
          <h2 className="home-title">Cada repetición<br /><span>cuenta.</span></h2>
          <p className="home-subtitle">Un plan a tu medida empieza con una referencia real. Lo demás es constancia.</p>
        </div>
        <div className="card home-start-card">
          <span className="home-index">01 <span>/ 03</span></span>
          <p className="eyebrow">PUNTO DE PARTIDA</p>
          <h3 className="section-title">Encuentra tu nivel</h3>
          <p className="muted">Haz el máximo de flexiones seguidas con buena forma. Con ese número recibirás tu primera sesión.</p>
          <div className="actions">
            <Link className="button primary" to="/test">Hacer test inicial <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>
    )
  }

  if (state.status === 'MAINTENANCE') {
    return (
      <section className="home-page">
        <div className="home-intro">
          <p className="eyebrow">NUEVA ETAPA</p>
          <h2 className="home-title">La constancia<br /><span>es la meta.</span></h2>
          <p className="home-subtitle">Has construido una base sólida. Ahora toca mantenerla.</p>
        </div>
        <div className="card home-start-card">
          <span className="home-index">60+ <span>/ COMPLETADO</span></span>
          <p className="eyebrow">PROGRAMA COMPLETADO</p>
          <h3 className="section-title">Has llegado al mantenimiento</h3>
          <p className="muted">Completaste el nivel 60+. Puedes seguir entrenando con la rutina de mantenimiento.</p>
          <div className="actions">
            <Link className="button secondary" to="/historial">Ver historial</Link>
            <Link className="button ghost" to="/test">Repetir test</Link>
          </div>
        </div>
      </section>
    )
  }

  const blocked = !state.canTrainToday
  const levelData = state.levelId ? getLevel(state.levelId) : null
  const total = levelData?.workouts.length ?? 0
  const workoutIndex = levelData && workout ? levelData.workouts.findIndex((item) => item.id === workout.id) : -1
  const position = workoutIndex >= 0 ? workoutIndex + 1 : 0
  const progress = total > 0 && position > 0 ? (position / total) * 100 : 0

  return (
    <section className="home-page">
      <div className="home-intro">
        <div>
          <p className="eyebrow">TU ENTRENAMIENTO · HOY</p>
          <h2 className="home-title">Un día más<br /><span>fuerte.</span></h2>
        </div>
        <div className="level-stamp">
          <span className="level-stamp-label">NIVEL ACTUAL</span>
          <strong>{level?.label ?? state.levelId}</strong>
        </div>
      </div>

      <div className="home-dashboard">
        <article className="session-card">
          <div className="session-card-top">
            <p className="session-kicker"><span className="live-dot" /> SIGUIENTE SESIÓN</p>
            <span className="session-attempt">INTENTO <b className="num">{state.attempt}</b></span>
          </div>
          <div className="session-title-wrap">
            <span className="session-number num">{workout?.day ?? position}<span className="session-number-unit">/ {total || '—'}</span></span>
            <div className="session-title-copy">
              <p className="session-label">SESIÓN</p>
              <h3>{workout?.id ?? 'Preparada'}</h3>
            </div>
          </div>
          <div className="session-progress">
            <div className="session-progress-head">
              <span>Progreso del nivel</span>
              <strong className="num">{position} <span>/ {total}</span></strong>
            </div>
            <div className="progress-track" aria-label={`Sesión ${position} de ${total}`}>
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
          {blocked && state.availableFrom ? (
            <p className="session-status status-rest">
              <span className="status-icon" aria-hidden="true">↗</span>
              Descanso recomendado hasta <strong>{formatLocalDate(state.availableFrom)}</strong>
            </p>
          ) : (
            <p className="session-status status-ready">
              <span className="status-icon" aria-hidden="true">✓</span>
              Recuperado y listo para entrenar
            </p>
          )}
          <div className="session-footer">
            <Link className="button primary session-cta" to="/hoy">
              {blocked ? 'Ver sesión' : 'Empezar sesión'} <span aria-hidden="true">↗</span>
            </Link>
            <span className="session-motto">EL PROGRESO<br />NO SE PAUSA.</span>
          </div>
        </article>

        <aside className="workout-card">
          <div className="workout-card-heading">
            <p className="eyebrow">EN FOCO</p>
            <span className="workout-level">{level?.id}</span>
          </div>
          <h3>Tu sesión,<br />sin ruido.</h3>
          <p className="workout-description">El plan está hecho. Tú solo tienes que empezar.</p>
          {workout && (
            <div className="workout-metrics">
              <div className="workout-metric">
                <span className="metric-value num">{workout.sets.length}</span>
                <span className="metric-label">SERIES</span>
              </div>
              <div className="workout-metric">
                <span className="metric-value num">{workout.rest_seconds}<small>s</small></span>
                <span className="metric-label">DESCANSO</span>
              </div>
              <div className="workout-metric">
                <span className="metric-value num">{workout.planned_reps_min}</span>
                <span className="metric-label">REPS MÍN.</span>
              </div>
            </div>
          )}
          <Link className="workout-link" to="/hoy">Ver el entrenamiento <span aria-hidden="true">→</span></Link>
        </aside>
      </div>

      <div className="home-bottomline">
        <span>HECHO A TU MEDIDA</span>
        <span>UNA SESIÓN A LA VEZ <i aria-hidden="true">✳</i></span>
      </div>
    </section>
  )
}
