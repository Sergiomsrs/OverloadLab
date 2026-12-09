import { Outlet, useLocation } from 'react-router'

export function FlowLayout() {
  const isToday = useLocation().pathname === '/hoy'

  return (
    <div className="canvas-bg min-h-screen bg-surface">
      <div className={`app-shell-flow${isToday ? ' today-shell' : ''}`}>
        <Outlet />
      </div>
    </div>
  )
}
