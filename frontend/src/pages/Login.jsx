import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Loader2, MapPin } from 'lucide-react'
import { useLogin, useRegister } from '../hooks/useAuth'

// ── Pushpin ───────────────────────────────────────────────────────────────────
function Pin({ color = 'red' }) {
  const bg = {
    red:    'radial-gradient(circle at 38% 35%, #ff8080, #cc1111)',
    blue:   'radial-gradient(circle at 38% 35%, #6eb5d4, #2a6e9a)',
    yellow: 'radial-gradient(circle at 38% 35%, #f9d97a, #c8890a)',
  }
  return (
    <div
      className="absolute -top-4 left-1/2 -translate-x-1/2 z-10 w-7 h-7 rounded-full flex items-center justify-center"
      style={{ background: bg[color], boxShadow: '0 4px 8px rgba(0,0,0,0.55), inset 0 1px 2px rgba(255,255,255,0.25)' }}
    >
      <div className="w-2.5 h-2.5 rounded-full"
        style={{ background: 'radial-gradient(circle at 40% 40%, rgba(255,255,255,0.6), rgba(255,255,255,0.1))' }} />
    </div>
  )
}

// ── Password input ────────────────────────────────────────────────────────────
function PasswordInput({ id, label, value, onChange, placeholder = 'Enter password' }) {
  const [show, setShow] = useState(false)
  return (
    <div>
      <label htmlFor={id} className="paper-label">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="chalk-input pr-11"
          autoComplete="current-password"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
          style={{ color: '#a09060' }}
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  )
}

// ── Login form ────────────────────────────────────────────────────────────────
function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const loginMutation = useLogin()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email || !password) return
    loginMutation.mutate({ email, password })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <label htmlFor="login-email" className="paper-label">Email address</label>
        <input
          id="login-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="chalk-input"
          autoComplete="email"
          required
        />
      </div>

      <PasswordInput
        id="login-password"
        label="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Your password"
      />

      <button
        type="submit"
        disabled={loginMutation.isPending}
        className="btn-chalk w-full py-3 text-lg justify-center mt-2"
      >
        {loginMutation.isPending ? (
          <><Loader2 size={18} className="animate-spin" />Signing in…</>
        ) : '✏️ Sign In'}
      </button>
    </form>
  )
}

// ── Register form ─────────────────────────────────────────────────────────────
function RegisterForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [localError, setLocalError] = useState('')
  const registerMutation = useRegister()

  const handleSubmit = (e) => {
    e.preventDefault()
    setLocalError('')
    if (password.length < 8) { setLocalError('Password must be at least 8 characters.'); return }
    if (password !== confirm) { setLocalError('Passwords do not match.'); return }
    registerMutation.mutate({ email, password })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div>
        <label htmlFor="reg-email" className="paper-label">Email address</label>
        <input
          id="reg-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="chalk-input"
          autoComplete="email"
          required
        />
      </div>

      <PasswordInput
        id="reg-password"
        label="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="At least 8 characters"
      />

      <PasswordInput
        id="reg-confirm"
        label="Confirm password"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        placeholder="Repeat your password"
      />

      {localError && (
        <p className="text-sm -mt-2" style={{ color: '#c0392b' }}>{localError}</p>
      )}

      <p className="text-xs -mt-1" style={{ color: '#8a7a50', fontStyle: 'italic' }}>
        You'll receive 3 free lessons to start. No credit card needed.
      </p>

      <button
        type="submit"
        disabled={registerMutation.isPending}
        className="btn-chalk w-full py-3 text-lg justify-center mt-2"
      >
        {registerMutation.isPending ? (
          <><Loader2 size={18} className="animate-spin" />Enrolling…</>
        ) : '🎓 Enroll Free'}
      </button>
    </form>
  )
}

// ── Main Login page ───────────────────────────────────────────────────────────
export default function Login() {
  const [tab, setTab] = useState('login')

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16">

      {/* Logo link */}
      <Link to="/" className="flex items-center gap-2 mb-12">
        <MapPin size={28} style={{ color: '#e63946' }} />
        <span className="font-chalk text-3xl font-bold chalk-text">TackBoard</span>
      </Link>

      {/* Paper card pinned to the board */}
      <div className="relative w-full max-w-md pt-6">
        <Pin color={tab === 'login' ? 'red' : 'blue'} />

        <div className="paper-card-clean shadow-paper-lg">

          {/* Tab toggle — sticky note style */}
          <div className="flex gap-1 mb-8 -mt-2">
            <button
              type="button"
              onClick={() => setTab('login')}
              className="flex-1 py-2 rounded-t font-chalk text-base font-semibold transition-all duration-150"
              style={{
                backgroundColor: tab === 'login' ? '#f5d94e' : 'rgba(0,0,0,0.06)',
                color: tab === 'login' ? '#1a2e10' : '#8a7a50',
                boxShadow: tab === 'login' ? '0 2px 0 #b8a020' : 'none',
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setTab('register')}
              className="flex-1 py-2 rounded-t font-chalk text-base font-semibold transition-all duration-150"
              style={{
                backgroundColor: tab === 'register' ? '#f5d94e' : 'rgba(0,0,0,0.06)',
                color: tab === 'register' ? '#1a2e10' : '#8a7a50',
                boxShadow: tab === 'register' ? '0 2px 0 #b8a020' : 'none',
              }}
            >
              Enroll
            </button>
          </div>

          {/* Heading */}
          <div className="mb-6">
            <h1 className="font-chalk text-3xl font-bold" style={{ color: '#3a2c10' }}>
              {tab === 'login' ? '👋 Welcome back!' : '🎓 Get started free'}
            </h1>
            <p className="mt-1 text-sm" style={{ color: '#7a6a40', fontStyle: 'italic' }}>
              {tab === 'login'
                ? 'Sign in to continue your job search.'
                : '3 free optimizations — no credit card.'}
            </p>
          </div>

          {tab === 'login' ? <LoginForm /> : <RegisterForm />}

          <p className="mt-6 text-center text-xs" style={{ color: '#8a7a50' }}>
            {tab === 'login' ? (
              <>No account yet?{' '}
                <button type="button" onClick={() => setTab('register')}
                  className="underline underline-offset-2 font-medium" style={{ color: '#8a5c10' }}>
                  Enroll free
                </button>
              </>
            ) : (
              <>Already enrolled?{' '}
                <button type="button" onClick={() => setTab('login')}
                  className="underline underline-offset-2 font-medium" style={{ color: '#8a5c10' }}>
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>
      </div>

      <p className="mt-8 text-sm text-chalk-dim opacity-50">
        <Link to="/" className="hover:opacity-80 transition-opacity">← Back to board</Link>
      </p>
    </div>
  )
}
