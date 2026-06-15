import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { authApi, PRACTICE_SIGNUP_SOURCE } from '../lib/api'

const USER_KEY = 'practice-parent-user'
const TOKEN_KEY = 'practice-parent-token'
const SOURCE_KEY = 'practice-signup-source'
const PROFILE_EXTRAS_KEY = 'practice-profile-extras'
const PROFILE_COMPLETE_KEY = 'practice-profile-complete'

export function AuthRedirectPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  const payload = useMemo(() => ({
    email: searchParams.get('email')?.trim() || '',
    password: searchParams.get('password') || '',
    auto: searchParams.get('auto') === '1',
    assignedPracticeId: searchParams.get('assignedPracticeId')?.trim() || '',
  }), [searchParams])

  useEffect(() => {
    let cancelled = false

    if (!payload.auto) {
      navigate('/login', { replace: true })
      return
    }
    if (!payload.email || !payload.password) {
      setError('Missing sign-in credentials.')
      return
    }

    const run = async () => {
      try {
        const response = await authApi.signIn({
          email: payload.email,
          password: payload.password,
          rememberMe: true,
        })
        if (cancelled) return
        if (!response.token || !response.student) {
          throw new Error(response.message || 'Sign-in failed')
        }

        localStorage.setItem(TOKEN_KEY, response.token)
        sessionStorage.removeItem(TOKEN_KEY)
        localStorage.setItem(USER_KEY, JSON.stringify(response.student))
        localStorage.setItem(SOURCE_KEY, PRACTICE_SIGNUP_SOURCE)

        try {
          const me = await authApi.getMe()
          if (!cancelled && me.profileExtras?.country && me.profileExtras?.timezone) {
            localStorage.setItem(
              PROFILE_EXTRAS_KEY,
              JSON.stringify({
                country: me.profileExtras.country,
                state: me.profileExtras.state || 'Lagos',
                timezone: me.profileExtras.timezone,
              }),
            )
            localStorage.setItem(PROFILE_COMPLETE_KEY, 'true')
          }
        } catch {
          /* profile extras optional for redirect */
        }

        const assignedId = payload.assignedPracticeId
        if (assignedId) {
          sessionStorage.setItem('practice-assigned-id', assignedId)
          navigate(`/practice/assigned/${assignedId}`, { replace: true })
        } else {
          navigate('/dashboard', { replace: true })
        }
      } catch (e) {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'Unable to sign in')
      }
    }

    void run()
    return () => {
      cancelled = true
    }
  }, [navigate, payload])

  return (
    <main className="grid min-h-screen place-items-center bg-[#12001f] px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 text-center backdrop-blur">
        {!error ? (
          <>
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-white" />
            <h1 className="text-lg font-semibold">Signing you in…</h1>
            <p className="mt-2 text-sm text-white/70">Redirecting to RYD Practice.</p>
          </>
        ) : (
          <>
            <h1 className="text-lg font-semibold text-rose-200">Sign-in failed</h1>
            <p className="mt-2 text-sm text-white/70">{error}</p>
            <button
              type="button"
              className="premium-btn-primary mt-6 rounded-xl px-4 py-2 text-sm font-semibold"
              onClick={() => navigate('/login', { replace: true })}
            >
              Go to login
            </button>
          </>
        )}
      </div>
    </main>
  )
}
