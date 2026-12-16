export interface AuthUser {
  id: string
  email: string
}

interface AuthSession {
  token: string
  user: AuthUser
}

const KEY = 'overloadlab.auth.v1'

export function getAuth(): AuthSession | null {
  const raw = localStorage.getItem(KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as Partial<AuthSession>
    if (typeof parsed.token !== 'string' || !parsed.user || typeof parsed.user.id !== 'string' || typeof parsed.user.email !== 'string') {
      return null
    }
    return { token: parsed.token, user: { id: parsed.user.id, email: parsed.user.email } }
  } catch {
    return null
  }
}

export function getToken(): string | null {
  return getAuth()?.token ?? null
}

export function setAuth(session: AuthSession): void {
  localStorage.setItem(KEY, JSON.stringify(session))
}

export function clearAuth(): void {
  localStorage.removeItem(KEY)
}
