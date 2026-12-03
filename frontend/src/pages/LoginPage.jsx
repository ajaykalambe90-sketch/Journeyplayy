import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { LogIn, Loader2, Eye, EyeOff, Ticket, PlayCircle, MapPin, Zap } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { validateAuth } from '../utils/validation'

export function LoginPage() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: 'demo@journeyplay.com', password: 'journeyplay' })
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  if (user) return <Navigate to="/dashboard" replace />

  const submit = async (event) => {
    event.preventDefault()
    const next = validateAuth(form, 'login')
    setErrors(next)
    setFailure('')
    if (Object.keys(next).length) return
    setBusy(true)
    try {
      await login(form)
      navigate(location.state?.from || '/dashboard', { replace: true })
    } catch (err) {
      setFailure(err.message || 'Could not sign in')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="page shell auth-shell">
      <div className="auth-grid">
        <section className="auth-visual">
          <img className="auth-photo" src="/images/journey-window.jpg" alt="" />
          <div className="auth-veil" aria-hidden="true" />
          <div className="auth-copy">
            <p className="auth-brand">JourneyPlay</p>
            <h1>The window seat is still yours.</h1>
            <p className="auth-lede">
              Sign in and the rest is already laid out — the coach, the pass that unlocks at
              departure, and the places worth the walk from the platform.
            </p>
            <ul className="auth-points">
              <li>
                <Ticket size={15} aria-hidden="true" />
                <span>
                  <strong>Boarding, solved.</strong> PNR, coach and platform on one card.
                </span>
              </li>
              <li>
                <PlayCircle size={15} aria-hidden="true" />
                <span>
                  <strong>Entertainment from departure.</strong> Hour-packs, not month-packs.
                </span>
              </li>
              <li>
                <MapPin size={15} aria-hidden="true" />
                <span>
                  <strong>An hour to spare?</strong> Places filtered by your arrival time.
                </span>
              </li>
            </ul>
            <svg className="auth-route" viewBox="0 0 300 26" aria-hidden="true" focusable="false">
              <path className="auth-route-line" d="M4 13 H296" />
              <circle className="auth-route-stop" cx="4" cy="13" r="3.5" />
              <circle className="auth-route-stop" cx="296" cy="13" r="3.5" />
            </svg>
          </div>
        </section>

        <section className="auth-panel">
          <form className="card card-pad stack auth-card" onSubmit={submit} noValidate>
            <div className="stack-sm">
              <p className="eyebrow">Welcome back</p>
              <h2 className="auth-title">Sign in</h2>
            </div>

            <p className="pill-note">
              <Zap size={15} style={{ flex: 'none', marginTop: 1 }} aria-hidden="true" />
              <span>
                Demo account is pre-filled — <strong>just hit sign in</strong> to walk the whole
                flow.
              </span>
            </p>

            <label className="field">
              <span className="label">Email</span>
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
              {errors.email ? (
                <span className="error-text" id="email-error">
                  {errors.email}
                </span>
              ) : null}
            </label>

            <label className="field">
              <span className="label">Password</span>
              <span className="input-affix">
                <input
                  className="input"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                />
                <button
                  type="button"
                  className="input-reveal"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </span>
              {errors.password ? <span className="error-text">{errors.password}</span> : null}
            </label>

            {failure ? (
              <p className="error-text" role="alert">
                {failure}
              </p>
            ) : null}

            <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>
              {busy ? <Loader2 size={17} /> : <LogIn size={16} />}
              {busy ? 'Signing in…' : 'Sign in'}
            </button>

            <p className="small muted text-center">
              New here?{' '}
              <Link className="link" to="/register">
                Create an account
              </Link>
            </p>
          </form>

          <p className="tiny muted text-center">
            Demo login · demo@journeyplay.com / journeyplay
          </p>
        </section>
      </div>
    </main>
  )
}
