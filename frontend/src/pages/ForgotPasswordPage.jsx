import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, MapPin } from 'lucide-react'
import apiClient from '../api/client'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await apiClient.post('/api/auth/forgot-password', { email })
      setSubmitted(true)
    } catch {
      setError('Something went wrong. Please try again.')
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
            background: 'radial-gradient(circle at 38% 35%, #6eb5d4, #2a6e9a)',
            boxShadow: '0 4px 8px rgba(0,0,0,0.55), inset 0 1px 2px rgba(255,255,255,0.25)',
          }}
        >
          <div className="w-2.5 h-2.5 rounded-full"
            style={{ background: 'radial-gradient(circle at 40% 40%, rgba(255,255,255,0.6), rgba(255,255,255,0.1))' }} />
        </div>

        <div className="paper-card-clean shadow-paper-lg">
          {submitted ? (
            <div className="text-center py-4">
              <div className="text-5xl mb-4">📬</div>
              <h2 className="font-chalk text-2xl font-bold mb-2" style={{ color: '#3a2c10' }}>Check your inbox</h2>
              <p className="text-sm leading-relaxed" style={{ color: '#7a6a40' }}>
                If an account with <strong>{email}</strong> exists, we've sent a password reset link. It expires in 1 hour.
              </p>
              <Link to="/login"
                className="inline-block mt-6 text-sm underline underline-offset-2 font-medium"
                style={{ color: '#8a5c10' }}>
                Back to sign in
              </Link>
            </div>
          ) : (
            <>
              <h1 className="font-chalk text-3xl font-bold mb-1" style={{ color: '#3a2c10' }}>Forgot password?</h1>
              <p className="text-sm mb-6" style={{ color: '#7a6a40', fontStyle: 'italic' }}>
                Enter your email and we'll send a reset link.
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div>
                  <label htmlFor="fp-email" className="paper-label">Email address</label>
                  <input
                    id="fp-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="chalk-input"
                    autoComplete="email"
                    required
                  />
                </div>

                {error && <p className="text-sm -mt-2" style={{ color: '#c0392b' }}>{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-chalk w-full py-3 text-lg justify-center mt-2"
                >
                  {loading ? (
                    <><Loader2 size={18} className="animate-spin" />Sending…</>
                  ) : '📧 Send reset link'}
                </button>
              </form>

              <p className="mt-6 text-center text-xs" style={{ color: '#8a7a50' }}>
                Remember it?{' '}
                <Link to="/login" className="underline underline-offset-2 font-medium" style={{ color: '#8a5c10' }}>
                  Sign in
                </Link>
              </p>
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
