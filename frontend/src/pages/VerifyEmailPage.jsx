import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MapPin, Loader2, CheckCircle, XCircle } from 'lucide-react'
import apiClient from '../api/client'
import { useQueryClient } from '@tanstack/react-query'
import { authKeys } from '../hooks/useAuth'

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const queryClient = useQueryClient()

  const [status, setStatus] = useState('loading') // 'loading' | 'success' | 'error'
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!token) {
      setStatus('error')
      setMessage('No verification token found in the link.')
      return
    }

    apiClient.get(`/auth/verify-email?token=${encodeURIComponent(token)}`)
      .then(() => {
        setStatus('success')
        // Refresh the current user cache so the banner disappears immediately
        queryClient.invalidateQueries({ queryKey: authKeys.currentUser })
      })
      .catch((err) => {
        setStatus('error')
        setMessage(err.response?.data?.detail || 'Verification failed. The link may have expired.')
      })
  }, [token])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16">

      <Link to="/" className="flex items-center gap-2 mb-12">
        <MapPin size={28} style={{ color: '#e63946' }} />
        <span className="font-chalk text-3xl font-bold chalk-text">TackBoard</span>
      </Link>

      <div className="relative w-full max-w-sm pt-6">
        {/* Pushpin */}
        <div
          className="absolute -top-4 left-1/2 -translate-x-1/2 z-10 w-7 h-7 rounded-full flex items-center justify-center"
          style={{
            background: status === 'success'
              ? 'radial-gradient(circle at 38% 35%, #5fe8b0, #1a8c5c)'
              : status === 'error'
              ? 'radial-gradient(circle at 38% 35%, #ff8080, #cc1111)'
              : 'radial-gradient(circle at 38% 35%, #f9d97a, #c8890a)',
            boxShadow: '0 4px 8px rgba(0,0,0,0.55), inset 0 1px 2px rgba(255,255,255,0.25)',
          }}
        >
          <div className="w-2.5 h-2.5 rounded-full"
            style={{ background: 'radial-gradient(circle at 40% 40%, rgba(255,255,255,0.6), rgba(255,255,255,0.1))' }} />
        </div>

        <div className="paper-card-clean shadow-paper-lg text-center">

          {status === 'loading' && (
            <>
              <Loader2 size={40} className="animate-spin mx-auto mb-4" style={{ color: '#8a7a50' }} />
              <h2 className="font-chalk text-2xl font-bold mb-2" style={{ color: '#3a2c10' }}>
                Verifying…
              </h2>
              <p className="text-sm font-sans" style={{ color: '#7a6a40' }}>
                Checking your verification link.
              </p>
            </>
          )}

          {status === 'success' && (
            <>
              <CheckCircle size={44} className="mx-auto mb-4" style={{ color: '#1a8c5c' }} />
              <h2 className="font-chalk text-2xl font-bold mb-2" style={{ color: '#3a2c10' }}>
                Email verified!
              </h2>
              <p className="text-sm font-sans mb-6" style={{ color: '#7a6a40' }}>
                Your email address has been confirmed. You now have full access to TackBoard.
              </p>
              <Link to="/app" className="btn-chalk px-6 py-2.5 inline-flex justify-center">
                ✏️ Go to the board
              </Link>
            </>
          )}

          {status === 'error' && (
            <>
              <XCircle size={44} className="mx-auto mb-4" style={{ color: '#c0392b' }} />
              <h2 className="font-chalk text-2xl font-bold mb-2" style={{ color: '#3a2c10' }}>
                Link invalid
              </h2>
              <p className="text-sm font-sans mb-6" style={{ color: '#7a6a40' }}>
                {message}
              </p>
              <div className="flex flex-col gap-3">
                <Link to="/app" className="btn-chalk px-6 py-2.5 inline-flex justify-center">
                  Go to the board
                </Link>
                <p className="text-xs font-sans" style={{ color: '#8a7a50' }}>
                  You can request a new link from the banner inside the app.
                </p>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  )
}
