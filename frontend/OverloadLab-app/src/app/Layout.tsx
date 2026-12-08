import { NavLink, Outlet, useLocation } from 'react-router'
import { useTrainingData } from './hooks'

export function Layout() {
  const { state, level } = useTrainingData()
  const isHome = useLocation().pathname === '/'
  const levelLabel = level?.label ?? (state.levelId ? `Nivel ${state.levelId}` : 'Sin nivel')

  return (
    <div className="canvas-bg min-h-screen bg-surface">
      <div className={isHome ? 'app-shell home-shell' : 'app-shell'}>
        <div className="app-content">
          {!isHome && (
            <header className="topbar">
              <div>
                <p className="eyebrow">Rutina</p>
                <h1 className="headline-lg text-on-surface">Flexiones</h1>
              </div>
              <div className="pill-level num">{levelLabel}</div>
            </header>
          )}
          {isHome ? <Outlet /> : <main><Outlet /></main>}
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
