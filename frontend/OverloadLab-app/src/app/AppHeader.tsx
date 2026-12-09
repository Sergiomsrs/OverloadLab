import type { ReactNode } from 'react'

type AppHeaderProps = {
  children: ReactNode
  subtitle?: string
  sticky?: boolean
}

export function AppHeader({ children, subtitle, sticky = false }: AppHeaderProps) {
  return (
    <header className={`app-header${sticky ? ' is-sticky' : ''}`}>
      <div className="app-header-brand">
        <span className="app-header-avatar" aria-hidden="true">OL</span>
        <span className="app-header-copy">
          <span className="headline-md truncate text-on-surface">OverloadLab</span>
          {subtitle && <span className="app-header-subtitle">{subtitle}</span>}
        </span>
      </div>
      <div className="app-header-actions">{children}</div>
    </header>
  )
}
