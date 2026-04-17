import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2, MapPin } from 'lucide-react'
import apiClient from '../api/client'

function PasswordInput({ id, label, value, onChange, placeholder }) {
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
          required
        />
        <button
          type="button"
          onClick={() => setShow(s => !s)}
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

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = searchParams.get('token') || ''

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  if (!token) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="paper-card-clean max-w-md w-full text-center py-8">
          <p className="text-4xl mb-4">⚠️</p>
          <h2 className="font-chalk text-2xl font-bold mb-2" style={{ color: '#3a2c10' }}>Invalid link</h2>
          <p className="text-sm mb-6" style={{ color: '#7a6a40' }}>
            This reset link is missing or malformed. Please request a new one.
          </p>
          <Link to="/forgot-password" className="btn-chalk py-2 px-6">Request new link</Link>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password.length < 8) { setError('Password must be at least 8 characters.'); return }
    if (!/[A-Z]/.test(password)) { setError('Password must contain at least one uppercase letter.'); return }
    if (!/[^A-Za-z0-9]/.test(password)) { setError('Password must contain at least one special character.'); return }
    if (password !== confirm) { setError('Passwords do not match.'); return }

    setLoading(true)
    try {
      await apiClient.post('/api/auth/reset-password', { token, new_password: password })
      setDone(true)
      setTimeout(() => navigate('/login'), 3000)
    } catch (err) {
      const detail = err?.response?.data?.detail
      setError(typeof detail === 'string' ? detail : 'Invalid or expired reset link. Please request a new one.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
      <Link to="/" className="flex items-center gap-2 mb-12">
        <MapPin size={28} style={{ color: '#e63946' }} />
        <span className="font-chalk text-3xl font-bold chalk-text">TackBoard</span>
      </Link>

      <div className="relative w-full max-w-md pt-6">
        <div
          className="absolute -top-4 left-1/2 -translate-x-1/2 z-10 w-7 h-7 rounded-full flex items-center justify-center"
          style={{
            background: 'radial-gradient(circle at 38% 35%, #5fe8b0, #1a8c5c)',
            boxShadow: '0 4px 8px rgba(0,0,0,0.55), inset 0 1px 2px rgba(255,255,255,0.25)',
          }}
        >
          <div className="w-2.5 h-2.5 rounded-full"
            style={{ background: 'radial-gradient(circle at 40% 40%, rgba(255,255,255,0.6), rgba(255,255,255,0.1))' }} />
        </div>

        <div className="paper-card-clean shadow-paper-lg">
          {done ? (
            <div className="text-center py-4">
              <div className="text-5xl mb-4">✅</div>
              <h2 className="font-chalk text-2xl font-bold mb-2" style={{ color: '#3a2c10' }}>Password updated!</h2>
              <p className="text-sm" style={{ color: '#7a6a40' }}>
                Redirecting you to sign in…
              </p>
            </div>
          ) : (
            <>
              <h1 className="font-chalk text-3xl font-bold mb-1" style={{ color: '#3a2c10' }}>New password</h1>
              <p className="text-sm mb-6" style={{ color: '#7a6a40', fontStyle: 'italic' }}>
                Choose a strong password to secure your account.
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <PasswordInput
                  id="rp-password"
                  label="New password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, 1 uppercase, 1 special"
                />
                <PasswordInput
                  id="rp-confirm"
                  label="Confirm new password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Repeat your new password"
                />

                {error && <p className="text-sm -mt-2" style={{ color: '#c0392b' }}>{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-chalk w-full py-3 text-lg justify-center mt-2"
                >
                  {loading ? (
                    <><Loader2 size={18} className="animate-spin" />Saving…</>
                  ) : '🔑 Set new password'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      <p className="mt-8 text-sm text-chalk-dim opacity-50">
        <Link to="/" className="hover:opacity-80 transition-opacity">← Back to board</Link>
      </p>
    </div>
  )
}
