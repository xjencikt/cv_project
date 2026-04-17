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

// ── Google OAuth button ───────────────────────────────────────────────────────
const GOOGLE_AUTH_BASE = `${import.meta.env.VITE_API_URL || '/api'}/auth/google`

function GoogleButton({ mode }) {
  return (
    <a
      href={`${GOOGLE_AUTH_BASE}?mode=${mode}`}
      className="flex items-center justify-center gap-3 w-full py-2.5 px-4 rounded-lg border transition-colors font-medium text-sm"
      style={{
        borderColor: '#c8b87a',
        backgroundColor: 'rgba(255,255,255,0.7)',
        color: '#3a2c10',
      }}
    >
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
        <path fill="none" d="M0 0h48v48H0z"/>
      </svg>
      Continue with Google
    </a>
  )
}

function Divider() {
  return (
    <div className="flex items-center gap-3 my-5">
      <div className="flex-1 h-px" style={{ backgroundColor: '#c8b87a', opacity: 0.5 }} />
      <span className="text-xs" style={{ color: '#8a7a50' }}>or</span>
      <div className="flex-1 h-px" style={{ backgroundColor: '#c8b87a', opacity: 0.5 }} />
    </div>
  )
}

// ── Login form ────────────────────────────────────────────────────────────────
function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const loginMutation = useLogin()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email || !password) return
    loginMutation.mutate({ email, password, rememberMe })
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

      <div>
        <PasswordInput
          id="login-password"
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Your password"
        />
        <div className="flex justify-end mt-1">
          <Link to="/forgot-password" className="text-xs hover:underline" style={{ color: '#8a5c10' }}>
            Forgot password?
          </Link>
        </div>
      </div>

      <label className="flex items-center gap-2 cursor-pointer select-none -mt-1">
        <input
          type="checkbox"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.target.checked)}
          className="w-4 h-4 rounded accent-amber-700"
        />
        <span className="text-sm font-sans" style={{ color: '#7a6a40' }}>Keep me signed in</span>
      </label>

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
    if (!/[A-Z]/.test(password)) { setLocalError('Password must contain at least one uppercase letter.'); return }
    if (!/[^A-Za-z0-9]/.test(password)) { setLocalError('Password must contain at least one special character (e.g. !@#$%).'); return }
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
        placeholder="Min 8 chars, 1 uppercase, 1 special"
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

          <GoogleButton mode={tab === 'login' ? 'login' : 'register'} />
          <Divider />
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
