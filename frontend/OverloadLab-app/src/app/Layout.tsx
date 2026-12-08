import { NavLink, Outlet } from 'react-router'
import { useTrainingData } from './hooks'

export function Layout() {
  const { state, level } = useTrainingData()
  const levelLabel = level?.label ?? (state.levelId ? `Nivel ${state.levelId}` : 'Sin nivel')

  return (
    <div className="canvas-bg min-h-screen bg-surface">
      <div className="app-shell">
        <div>
          <header className="topbar">
            <div>
              <p className="eyebrow">Rutina</p>
              <h1 className="headline-lg text-on-surface">Flexiones</h1>
            </div>
            <div className="pill-level num">{levelLabel}</div>
          </header>
          <main>
            <Outlet />
          </main>
        </div>

        <nav className="bottom-nav" aria-label="Navegación principal">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
            <span>Inicio</span>
          </NavLink>
          <NavLink to="/historial" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
            <span>Progreso</span>
          </NavLink>
        </nav>
      </div>
    </div>
  )
}
