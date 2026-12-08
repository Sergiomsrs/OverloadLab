import { NavLink, Outlet } from 'react-router'

export function Layout() {
  return (
    <div className="app-bg">
      <div className="app-shell">
        <header className="topbar">
          <div className="brand-block">
            <div className="brand-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M4 15h3l2-6 3 8 2-5h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="brand-block-copy">
              <p className="eyebrow">OVERLOADLAB</p>
              <h1 className="brand">Flexiones<span className="brand-period">.</span></h1>
            </div>
          </div>
          <nav className="header-nav" aria-label="Navegación principal">
            <NavLink to="/" end className={({ isActive }) => isActive ? 'header-nav-item active' : 'header-nav-item'}>Resumen</NavLink>
            <NavLink to="/hoy" className={({ isActive }) => isActive ? 'header-nav-item active' : 'header-nav-item'}>Entrenamiento</NavLink>
            <NavLink to="/historial" className={({ isActive }) => isActive ? 'header-nav-item active' : 'header-nav-item'}>Progreso</NavLink>
          </nav>
          <span className="topbar-label">TU PLAN · TU RITMO</span>
        </header>
        <main className="main">
          <Outlet />
        </main>
        <nav className="bottom-nav" aria-label="Navegación principal">
          <NavLink to="/" end className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
            <span className="nav-icon" aria-hidden="true">⌂</span><span>Inicio</span>
          </NavLink>
          <NavLink to="/hoy" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
            <span className="nav-icon" aria-hidden="true">↗</span><span>Entrenar</span>
          </NavLink>
          <NavLink to="/historial" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
            <span className="nav-icon" aria-hidden="true">▤</span><span>Progreso</span>
          </NavLink>
        </nav>
      </div>
    </div>
  )
}
