import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { UserPlus, Loader2, ShieldCheck, ArrowLeft } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { validateAuth } from '../utils/validation'

export function RegisterPage() {
  const { register, verifyOtp, login, user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [errors, setErrors] = useState({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const [stage, setStage] = useState('details')
  const [otp, setOtp] = useState('')
  const [devOtp, setDevOtp] = useState('')

  if (user) return <Navigate to="/dashboard" replace />

  const createAccount = async (event) => {
    event.preventDefault()
    const next = validateAuth(form, 'register')
    setErrors(next)
    setFailure('')
    if (Object.keys(next).length) return

    setBusy(true)
    try {
      const result = await register(form)
      setDevOtp(result.devOtp || '')
      setStage('verify')
      toast.toast('Account created — enter the 6-digit code to verify')
    } catch (err) {
      setFailure(err.message || 'Could not create the account')
    } finally {
      setBusy(false)
    }
  }

  const verify = async (event) => {
    event.preventDefault()
    setFailure('')
    if (!/^\d{6}$/.test(otp)) {
      setFailure('Enter the 6-digit code')
      return
    }
    setBusy(true)
    try {
      await verifyOtp({ email: form.email, otp })
      await login({ email: form.email, password: form.password })
      toast.toast('Verified — welcome aboard')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setFailure(err.message || 'That code did not work')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="page shell" style={{ maxWidth: 900 }}>
      <div
        className="grid"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', alignItems: 'center' }}
      >
        <div className="stack">
          <p className="eyebrow">Start here</p>
          <h1 style={{ fontSize: 'clamp(1.9rem, 3.6vw, 2.7rem)' }}>
            One account for the whole journey.
          </h1>
          <p className="soft">
            Tickets, rooms, passes and cab consents all sit under one profile — so the next trip is
            two minutes of clicking, not twenty.
          </p>
          <ul className="small soft stack-sm" style={{ paddingLeft: 18, margin: 0 }}>
            <li>Passes start at departure, not on a calendar month.</li>
            <li>Hotels are filtered by your actual arrival time.</li>
            <li>Cab consent can be withdrawn until a driver is assigned.</li>
          </ul>
        </div>

        {stage === 'details' ? (
          <form className="card card-pad stack" onSubmit={createAccount} noValidate>
            <h3>Create account</h3>

            <label className="field">
              <span className="label">Full name</span>
              <input
                className="input"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name ? <span className="error-text">{errors.name}</span> : null}
            </label>

            <label className="field">
              <span className="label">Email</span>
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email ? <span className="error-text">{errors.email}</span> : null}
            </label>

            <label className="field">
              <span className="label">Phone (optional)</span>
              <input
                className="input"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                autoComplete="tel"
                placeholder="+91…"
              />
            </label>

            <label className="field">
              <span className="label">Password</span>
              <input
                className="input"
                type="password"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
              />
              {errors.password ? <span className="error-text">{errors.password}</span> : null}
              <span className="hint">At least 8 characters.</span>
            </label>

            {failure ? (
              <p className="error-text" role="alert">
                {failure}
              </p>
            ) : null}

            <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>
              {busy ? <Loader2 size={17} /> : <UserPlus size={16} />}
              {busy ? 'Creating…' : 'Create account'}
            </button>

            <p className="small muted text-center">
              Already have one?{' '}
              <Link className="link" to="/login">
                Sign in
              </Link>
            </p>
          </form>
        ) : (
          <form className="card card-pad stack" onSubmit={verify} noValidate>
            <p className="eyebrow">One more step</p>
            <h3>Verify {form.email}</h3>
            <p className="small soft">
              We sent a 6-digit code to that address.
              {devOtp ? ' In development the server returns it directly.' : ''}
            </p>

            {devOtp ? (
              <div className="pill-note teal">
                <ShieldCheck size={17} style={{ flex: 'none', marginTop: 1 }} />
                <span>
                  Dev code: <strong className="num">{devOtp}</strong>
                </span>
              </div>
            ) : null}

            <label className="field">
              <span className="label">Verification code</span>
              <input
                className="input num"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                style={{ letterSpacing: '0.4em', fontSize: '1.1rem' }}
              />
            </label>

            {failure ? (
              <p className="error-text" role="alert">
                {failure}
              </p>
            ) : null}

            <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>
              {busy ? <Loader2 size={17} /> : <ShieldCheck size={16} />}
              {busy ? 'Verifying…' : 'Verify and sign in'}
            </button>

            <button
              type="button"
              className="btn btn-quiet btn-sm"
              onClick={() => {
                setStage('details')
                setOtp('')
                setFailure('')
              }}
            >
              <ArrowLeft size={13} /> Change details
            </button>
          </form>
        )}
      </div>
    </main>
  )
}
