import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthSplitLayout } from '../components/AuthSplitLayout'
import { authApi } from '../lib/api'

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authApi.requestPasswordOtp(email)
      navigate('/otp', {
        replace: true,
        state: {
          purpose: 'reset',
          email,
        },
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send OTP')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthSplitLayout>
      <p className="auth-eyebrow">Password reset</p>
      <h1>Forgot your password?</h1>
      <p className="auth-subtext">Enter your email to receive a one-time verification code.</p>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {error ? <p className="error">{error}</p> : null}
        <button type="submit" disabled={!email || loading}>
          {loading ? 'Sending...' : 'Send code'}
        </button>
      </form>
      <p className="auth-footer">
        Back to <Link to="/login">Login</Link>
      </p>
    </AuthSplitLayout>
  )
}
