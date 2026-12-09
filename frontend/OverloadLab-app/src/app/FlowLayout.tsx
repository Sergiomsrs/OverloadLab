import { Outlet } from 'react-router'
import { AppBackground } from './AppBackground'

export function FlowLayout() {
  return (
    <AppBackground>
      <div className="app-shell-flow">
        <Outlet />
      </div>
    </AppBackground>
  )
}
