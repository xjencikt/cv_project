import { useState } from 'react'
import { MailCheck, Loader2, X } from 'lucide-react'
import toast from 'react-hot-toast'
import apiClient from '../api/client'

export default function VerificationBanner({ email }) {
  const [sending, setSending] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  const handleResend = async () => {
    setSending(true)
    try {
      await apiClient.post('/auth/resend-verification')
      toast.success('Verification email sent — check your inbox.')
    } catch (err) {
      const msg = err.response?.data?.detail || 'Could not send email. Try again shortly.'
      toast.error(msg)
    } finally {
      setSending(false)
    }
  }

  return (
    <div
      className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm font-sans"
      style={{
        background: 'rgba(245,217,78,0.10)',
        borderBottom: '1px dashed rgba(245,217,78,0.45)',
        color: '#c8a020',
      }}
    >
      <div className="flex items-center gap-2 min-w-0">
        <MailCheck size={15} className="shrink-0" />
        <span className="truncate">
          Please verify your email
          {email ? <> — we sent a link to <strong>{email}</strong></> : ''}.
        </span>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={handleResend}
          disabled={sending}
          className="flex items-center gap-1.5 text-xs px-3 py-1 rounded transition-colors"
          style={{
            background: 'rgba(245,217,78,0.15)',
            border: '1px solid rgba(245,217,78,0.4)',
            color: '#c8a020',
          }}
        >
          {sending ? <><Loader2 size={12} className="animate-spin" /> Sending…</> : 'Resend email'}
        </button>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss"
          style={{ color: '#c8a020', opacity: 0.6 }}
          className="hover:opacity-100 transition-opacity"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  )
}
