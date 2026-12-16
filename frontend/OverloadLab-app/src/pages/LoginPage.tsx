import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { getToken } from '../data/api/authStorage'
import { login, register } from '../data/api/auth'
import { setAuth } from '../data/api/authStorage'
import { AppBackground } from '../app/AppBackground'
import { AppHeader } from '../app/AppHeader'

export function LoginPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  if (getToken()) return <Navigate to="/inicio" replace />

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setPending(true)
    try {
      const response = mode === 'login'
        ? await login(email, password)
        : await register(email, password)
      setAuth({ token: response.token, user: { id: response.user.id, email: response.user.email } })
      navigate('/inicio', { replace: true })
    } catch (exception) {
      const message = exception instanceof Error ? exception.message : 'No se pudo completar la acción'
      setError(message)
    } finally {
      setPending(false)
    }
  }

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

          <form className="login-form card elev-1" onSubmit={onSubmit}>
            <label className="login-field">
              <span className="label-sm text-outline">Email</span>
              <input
                className="input"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Introduce tu email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>

            <label className="login-field">
              <span className="label-sm text-outline">Contraseña</span>
              <input
                className="input"
                type="password"
                name="password"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="Introduce tu contraseña"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
              />
            </label>

            {error && <p className="test-error body-md text-error-text" role="alert">{error}</p>}

            <button type="submit" className="btn-primary elev-3 label-lg" disabled={pending}>
              {pending ? 'Un momento...' : mode === 'login' ? 'Acceder' : 'Crear cuenta'}
            </button>

            <button
              type="button"
              className="btn-secondary min-h-[44px]"
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}
            >
              {mode === 'login' ? 'Crear cuenta nueva' : 'Ya tengo cuenta'}
            </button>
          </form>

          <Link className="app-header-action self-center" to="/">Volver a la página principal</Link>
        </main>
      </div>
    </AppBackground>
  )
}
