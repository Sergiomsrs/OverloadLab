import { Outlet } from 'react-router'

export function FlowLayout() {
  return (
    <div className="canvas-bg min-h-screen bg-surface">
      <div className="app-shell-flow">
        <Outlet />
      </div>
    </div>
  )
}
