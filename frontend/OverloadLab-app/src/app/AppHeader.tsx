import type { ReactNode } from 'react'
import { Link } from 'react-router'

type AppHeaderProps = {
  children?: ReactNode
  contextActions?: ReactNode
  bleed?: boolean
  subtitle?: string
  sticky?: boolean
}

export function AppHeader({ children, contextActions, bleed = false, subtitle, sticky = false }: AppHeaderProps) {
  return (
    <header className={`app-header${sticky ? ' is-sticky' : ''}${bleed ? ' is-bleed' : ''}`}>
      <details className="app-header-menu">
        <summary className="app-header-brand" aria-label="Abrir menú contextual" title="Menú">
          <span className="app-header-avatar" aria-hidden="true">OL</span>
          <span className="app-header-copy">
            <span className="headline-md truncate text-on-surface">OverloadLab</span>
            {subtitle && <span className="app-header-subtitle">{subtitle}</span>}
          </span>
          <svg className="app-header-menu-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="m7 10 5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <div className="app-header-menu-popover">
          {contextActions}
          {contextActions && <div className="app-header-menu-divider" />}
          <Link className="app-header-menu-item" to="/">Salir a la landing</Link>
        </div>
      </details>
      {children && (
        <div className="app-header-actions">
          {children}
        </div>
      )}
    </header>
  )
}
