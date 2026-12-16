const raw = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim()

export const API_BASE_URL = (raw && raw.length > 0 ? raw : 'http://localhost:8080').replace(/\/+$/, '')
