import { Link, useNavigate } from 'react-router'
import { AppBackground } from '../app/AppBackground'
import { AppHeader } from '../app/AppHeader'

export function LoginPage() {
  const navigate = useNavigate()

  return (
    <AppBackground>
      <div className="login-shell">
        <AppHeader subtitle="Acceso" />

        <main className="login-main">
          <section className="login-intro">
            <span className="label-sm text-accent">Bienvenido</span>
            <h1 className="headline-lg text-on-surface">Accede a OverloadLab</h1>
            <p className="body-md muted">
              Inicia sesión para continuar con tu entrenamiento.
            </p>
          </section>

          <form
            className="login-form card elev-1"
            onSubmit={(event) => {
              event.preventDefault()
              navigate('/inicio')
            }}
          >
            <label className="login-field">
              <span className="label-sm text-outline">Usuario</span>
              <input
                className="input"
                type="text"
                name="username"
                autoComplete="username"
                placeholder="Introduce tu usuario"
              />
            </label>

            <label className="login-field">
              <span className="label-sm text-outline">Contraseña</span>
              <input
                className="input"
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder="Introduce tu contraseña"
              />
            </label>

            <button type="submit" className="btn-primary elev-3 label-lg">
              Acceder
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <p className="login-note">
              Por ahora puedes continuar sin completar estos campos.
            </p>
          </form>

          <Link className="app-header-action self-center" to="/">
            Volver a la página principal
          </Link>
        </main>
      </div>
    </AppBackground>
  )
}
