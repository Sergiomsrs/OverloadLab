import type { ReactNode } from 'react'

type AppBackgroundProps = {
  children: ReactNode
}

export function AppBackground({ children }: AppBackgroundProps) {
  return (
    <div className="canvas-bg app-background">
      <img
        className="app-background-image"
        src="/images/fondo_suelo_gimnasio.webp"
        alt=""
        aria-hidden="true"
      />
      <div className="app-background-scrim" aria-hidden="true" />
      <div className="app-background-content">{children}</div>
    </div>
  )
}
