import axios from 'axios'

export const API_BASE_URL = import.meta.env.VITE_CBT_API_URL || 'http://localhost:5000/api'
export const TOKEN_STORAGE_KEY = 'practice-parent-token'

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || sessionStorage.getItem(TOKEN_STORAGE_KEY)
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  sessionStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem('practice-parent-user')
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearStoredAuth()
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        const guestPaths = ['/signup', '/otp', '/forgot-password', '/reset-password']
        const isGuest = guestPaths.some((p) => window.location.pathname.startsWith(p))
        if (!isGuest && window.location.pathname !== '/') {
          window.location.assign('/login')
        }
      }
    }
    return Promise.reject(error)
  },
)

export function readApiError(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    const apiMessage = (error.response?.data as { error?: string } | undefined)?.error
    return apiMessage || fallback
  }
  return fallback
}
