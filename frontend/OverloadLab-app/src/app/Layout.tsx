import { NavLink, Outlet, useLocation } from 'react-router'
import { AppBackground } from './AppBackground'
import { useTrainingData } from './hooks'

export function Layout() {
  const { state, level } = useTrainingData()
  const pathname = useLocation().pathname
  const isHome = pathname === '/inicio'
  const isHistory = pathname === '/historial'
  const levelLabel = level?.label ?? (state?.levelId ? `Nivel ${state.levelId}` : 'Sin nivel')

  return (
    <AppBackground>
      <div className={isHome ? 'app-shell home-shell' : isHistory ? 'app-shell history-shell' : 'app-shell'}>
        <div className="app-content">
          {!isHome && !isHistory && (
            <header className="topbar">
              <div>
                <p className="eyebrow">Rutina</p>
                <h1 className="headline-lg text-on-surface">Flexiones</h1>
              </div>
              <div className="pill-level num">{levelLabel}</div>
            </header>
          )}
          {isHome || isHistory ? <Outlet /> : <main><Outlet /></main>}
        </div>

        <nav className="bottom-nav" aria-label="Navegación principal">
          <NavLink to="/inicio" end className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
            <svg className="nav-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 10.5 12 4l8 6.5V20H4v-9.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
              <path d="M9 20v-6h6v6" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            </svg>
            <span>Hoy</span>
          </NavLink>
          <NavLink to="/historial" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
            <svg className="nav-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 19V5m0 14h16M8 15v-3m4 3V7m4 8v-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Progreso</span>
          </NavLink>
        </nav>
      </div>
    </AppBackground>
  )
}
