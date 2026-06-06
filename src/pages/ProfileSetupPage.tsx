import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ProfileLocationFields } from '../components/geo/ProfileLocationFields'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

export function ProfileSetupPage() {
  const navigate = useNavigate()
  const { theme } = useTheme()
  const { user, profileExtras, completeProfile, profileUpdating } = useAuth()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState({
    country: '',
    state: '',
    timezone: '',
  })
  const [error, setError] = useState('')

  useEffect(() => {
    setFirstName(user?.firstName && user.firstName.toLowerCase() !== 'practice' ? user.firstName : '')
    setLastName(user?.lastName && user.lastName.toLowerCase() !== 'student' ? user.lastName : '')
    setPhone(user?.phone || '')
    setLocation({
      country: profileExtras?.country || '',
      state: profileExtras?.state || '',
      timezone: profileExtras?.timezone || '',
    })
  }, [user, profileExtras])

  const canSubmit = useMemo(
    () =>
      [firstName, lastName, phone, location.state, location.timezone, location.country].every(
        (v) => v.trim().length > 0,
      ),
    [firstName, lastName, phone, location],
  )

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    try {
      await completeProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        state: location.state.trim(),
        timezone: location.timezone.trim(),
        country: location.country.trim(),
      })
      navigate('/practice/home', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile')
    }
  }

  return (
    <main className={`profile-setup-shell premium-app`} data-app-theme={theme}>
      <section className="profile-setup-layout">
        <aside className="profile-setup-left">
          <div className="profile-left-brand">
            <span className="profile-left-icon">◉</span>
            <p>RYD PRACTICE</p>
          </div>
          <h1>Almost there!</h1>
          <p className="profile-left-subtext">
            Tell us a bit about yourself so we can personalize your exam recommendations and track your progress
            accurately.
          </p>
          <div className="profile-left-divider" />
          <div className="profile-benefits">
            <div>
              <span>✦</span>
              <p>Personalized exam recommendations</p>
            </div>
            <div>
              <span>✦</span>
              <p>Track progress by state and region</p>
            </div>
            <div>
              <span>✦</span>
              <p>Join your local leaderboard</p>
            </div>
          </div>
          <p className="profile-step">Step 1 of 1 — Profile Details</p>
        </aside>

        <section className="profile-setup-right">
          <p className="profile-kicker">PROFILE SETUP</p>
          <h2>Complete your details</h2>
          <p className="profile-subtext">Tell us about you to personalize your practice journey.</p>

          <form className="profile-form" onSubmit={handleSubmit}>
            <div className="profile-grid-two">
              <label>
                First Name
                <input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </label>
              <label>
                Last Name
                <input value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </label>
            </div>

            <label>
              Phone Number
              <input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </label>

            <ProfileLocationFields values={location} onChange={setLocation} />

            {error ? <p className="error">{error}</p> : null}
            <button className="profile-submit" type="submit" disabled={!canSubmit || profileUpdating}>
              {profileUpdating ? 'Saving...' : 'Save & Continue →'}
            </button>
          </form>
        </section>
      </section>
    </main>
  )
}
