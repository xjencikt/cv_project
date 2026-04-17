import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { User, Shield, CreditCard, Eye, EyeOff, Loader2, AlertTriangle } from 'lucide-react'
import { useCurrentUser, useLogout } from '../hooks/useAuth'
import PricingModal from '../components/PricingModal'
import VerificationBanner from '../components/VerificationBanner'
import AppNav from '../components/AppNav'
import apiClient from '../api/client'
import toast from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'

// ── Pushpin ───────────────────────────────────────────────────────────────────
function Pin({ color = 'red' }) {
  const bg = {
    red:    'radial-gradient(circle at 38% 35%, #ff8080, #cc1111)',
    blue:   'radial-gradient(circle at 38% 35%, #6eb5d4, #2a6e9a)',
    yellow: 'radial-gradient(circle at 38% 35%, #f9d97a, #c8890a)',
    green:  'radial-gradient(circle at 38% 35%, #5fe8b0, #1a8c5c)',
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
function PasswordInput({ id, label, value, onChange, placeholder = '' }) {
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
        />
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
          style={{ color: '#a09060' }}
          aria-label={show ? 'Hide' : 'Show'}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  )
}

// ── Plan badge ────────────────────────────────────────────────────────────────
function PlanBadge({ plan }) {
  const styles = {
    free:  { bg: 'rgba(255,255,255,0.08)', color: '#a09060', label: '🎒 Free' },
    payg:  { bg: 'rgba(245,217,78,0.12)', color: '#c8890a', label: '📌 Pay-as-you-go' },
    pro:   { bg: 'rgba(95,232,176,0.12)', color: '#1a8c5c', label: '⭐ Pro' },
  }
  const s = styles[plan] ?? styles.free
  return (
    <span
      className="inline-block px-3 py-1 rounded-full text-sm font-semibold font-sans"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.color}55` }}
    >
      {s.label}
    </span>
  )
}

// ── Tab: Account ──────────────────────────────────────────────────────────────
function AccountTab({ user }) {
  const isOAuth = !user?.hashed_password_set  // we'll derive this from absence of password change success

  const [current, setCurrent] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [localError, setLocalError] = useState('')

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setLocalError('')
    if (newPw !== confirm) { setLocalError('New passwords do not match.'); return }
    if (newPw.length < 8) { setLocalError('Password must be at least 8 characters.'); return }
    if (!/[A-Z]/.test(newPw)) { setLocalError('Password must contain at least one uppercase letter.'); return }
    if (!/[^A-Za-z0-9]/.test(newPw)) { setLocalError('Password must contain at least one special character.'); return }

    setLoading(true)
    try {
      await apiClient.put('/auth/password', { current_password: current, new_password: newPw })
      toast.success('Password updated successfully.')
      setCurrent(''); setNewPw(''); setConfirm('')
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to update password.'
      if (err.response?.status === 400) {
        setLocalError('Password change is not available for Google-linked accounts.')
      } else {
        setLocalError(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">

      {/* Email */}
      <div>
        <h3 className="font-chalk text-lg font-semibold mb-3" style={{ color: '#3a2c10' }}>
          📧 Email address
        </h3>
        <div className="chalk-input opacity-70 cursor-not-allowed select-all" style={{ fontFamily: 'monospace' }}>
          {user?.email}
        </div>
        <p className="mt-1.5 text-xs font-sans" style={{ color: '#8a7a50', fontStyle: 'italic' }}>
          Email cannot be changed. Contact support if needed.
        </p>
      </div>

      <div className="chalk-divider" />

      {/* Change password */}
      <div>
        <h3 className="font-chalk text-lg font-semibold mb-3" style={{ color: '#3a2c10' }}>
          🔑 Change password
        </h3>
        <form onSubmit={handleChangePassword} className="flex flex-col gap-4 max-w-sm">
          <PasswordInput
            id="current-pw"
            label="Current password"
            value={current}
            onChange={e => setCurrent(e.target.value)}
            placeholder="Your current password"
          />
          <PasswordInput
            id="new-pw"
            label="New password"
            value={newPw}
            onChange={e => setNewPw(e.target.value)}
            placeholder="Min 8 chars, 1 uppercase, 1 special"
          />
          <PasswordInput
            id="confirm-pw"
            label="Confirm new password"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            placeholder="Repeat new password"
          />

          {localError && (
            <p className="text-sm" style={{ color: '#c0392b' }}>{localError}</p>
          )}

          <button
            type="submit"
            disabled={loading || !current || !newPw || !confirm}
            className="btn-chalk px-5 py-2 self-start"
          >
            {loading ? <><Loader2 size={15} className="animate-spin" /> Saving…</> : '✏️ Update password'}
          </button>
        </form>
      </div>
    </div>
  )
}

// ── Tab: Plan & Usage ─────────────────────────────────────────────────────────
function PlanTab({ user, onUpgrade, onUserRefresh }) {
  const credits = user?.credits ?? 0
  const plan = user?.plan ?? 'free'
  const endsAt = user?.subscription_ends_at ? new Date(user.subscription_ends_at) : null
  const isCancelling = plan === 'pro' && endsAt !== null

  const [cancelLoading, setCancelLoading] = useState(false)
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)

  const handleCancel = async () => {
    setCancelLoading(true)
    try {
      await apiClient.post('/api/payments/cancel-subscription')
      toast.success('Subscription cancelled. You keep Pro access until the end of your billing period.')
      setShowCancelConfirm(false)
      onUserRefresh()
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Failed to cancel. Please try again.'
      toast.error(msg)
    } finally {
      setCancelLoading(false)
    }
  }

  const fmtDate = (d) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })

  return (
    <div className="flex flex-col gap-8">

      {/* Current plan */}
      <div>
        <h3 className="font-chalk text-lg font-semibold mb-3" style={{ color: '#3a2c10' }}>
          📋 Current plan
        </h3>
        <div className="flex items-center gap-4 flex-wrap">
          <PlanBadge plan={plan} />
          {plan !== 'pro' && (
            <button type="button" onClick={onUpgrade} className="btn-chalk px-4 py-1.5 text-sm">
              ⭐ Upgrade to Pro
            </button>
          )}
        </div>
        {plan === 'pro' && !isCancelling && (
          <p className="mt-3 text-sm font-sans" style={{ color: '#1a8c5c' }}>
            You have unlimited optimizations on the Pro plan.
          </p>
        )}
        {isCancelling && (
          <div
            className="mt-3 px-4 py-3 rounded-lg text-sm font-sans"
            style={{ background: 'rgba(200,137,10,0.08)', border: '1px solid rgba(200,137,10,0.3)', color: '#7a5500' }}
          >
            Your Pro subscription is cancelled. You keep full access until{' '}
            <strong>{fmtDate(endsAt)}</strong>, then you move to the free plan.
            No further charges will be made.
          </div>
        )}

        {/* Cancel subscription */}
        {plan === 'pro' && !isCancelling && (
          <div className="mt-5">
            {!showCancelConfirm ? (
              <button
                type="button"
                onClick={() => setShowCancelConfirm(true)}
                className="text-sm font-sans underline underline-offset-2 transition-opacity hover:opacity-70"
                style={{ color: '#c0392b' }}
              >
                Cancel subscription
              </button>
            ) : (
              <div
                className="rounded-lg p-4 max-w-sm"
                style={{ background: 'rgba(192,57,43,0.06)', border: '1px dashed rgba(192,57,43,0.35)' }}
              >
                <p className="text-sm font-sans mb-3" style={{ color: '#7a3020' }}>
                  You'll keep Pro access until the end of your current billing period. After that, no more charges.
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={cancelLoading}
                    className="btn-chalk px-4 py-1.5 text-sm"
                    style={{ background: 'rgba(192,57,43,0.85)' }}
                  >
                    {cancelLoading ? <><Loader2 size={14} className="animate-spin" /> Cancelling…</> : 'Yes, cancel'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCancelConfirm(false)}
                    className="btn-chalk-outline px-4 py-1.5 text-sm"
                  >
                    Keep Pro
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="chalk-divider" />

      {/* Credits */}
      <div>
        <h3 className="font-chalk text-lg font-semibold mb-3" style={{ color: '#3a2c10' }}>
          📌 Credits
        </h3>
        <div className="flex items-end gap-3 mb-3">
          <span
            className="font-chalk text-5xl font-bold"
            style={{ color: credits > 0 ? '#3a2c10' : '#c0392b' }}
          >
            {plan === 'pro' ? '∞' : credits}
          </span>
          {plan !== 'pro' && (
            <span className="pb-2 text-sm font-sans" style={{ color: '#8a7a50' }}>
              credit{credits !== 1 ? 's' : ''} remaining
            </span>
          )}
        </div>

        {plan !== 'pro' && (
          <div className="flex gap-3 flex-wrap">
            <button type="button" onClick={onUpgrade}
              className="inline-flex items-center gap-2 px-4 py-2 rounded font-sans text-sm font-medium transition-all duration-150"
              style={{
                background: 'transparent',
                color: '#5a3e10',
                border: '2px dashed #b8a060',
                boxShadow: 'none',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(184,160,96,0.1)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
            >
              💳 Buy 10 credits — $4
            </button>
            <button type="button" onClick={onUpgrade} className="btn-chalk px-4 py-2 text-sm">
              ⭐ Go Pro — $14/mo
            </button>
          </div>
        )}
      </div>

      <div className="chalk-divider" />

      {/* Plan comparison */}
      <div>
        <h3 className="font-chalk text-lg font-semibold mb-4" style={{ color: '#3a2c10' }}>
          🗒️ Plan comparison
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm font-sans border-collapse" style={{ color: '#3a2c10' }}>
            <thead>
              <tr>
                <th className="text-left pb-3 pr-6 font-semibold" style={{ color: '#7a6a40' }}>Feature</th>
                <th className="text-center pb-3 pr-6 font-semibold" style={{ color: '#7a6a40' }}>Free</th>
                <th className="text-center pb-3 pr-6 font-semibold" style={{ color: '#c8890a' }}>Pay-as-you-go</th>
                <th className="text-center pb-3 font-semibold" style={{ color: '#1a8c5c' }}>Pro</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Resume optimization', '3 credits', '$0.40/use', '✓ Unlimited'],
                ['ATS score', '✓', '✓', '✓'],
                ['Cover letter gen', '✓', '✓', '✓'],
                ['CV builder + polish', '✓', '✓', '✓'],
                ['Job matching', '✓', '✓', '✓'],
                ['History', '✓', '✓', '✓'],
                ['Priority support', '—', '—', '✓'],
              ].map(([feat, free, payg, pro]) => (
                <tr key={feat} style={{ borderTop: '1px solid rgba(58,44,16,0.12)' }}>
                  <td className="py-2.5 pr-6 font-medium">{feat}</td>
                  <td className="py-2.5 pr-6 text-center" style={{ color: '#8a7a50' }}>{free}</td>
                  <td className="py-2.5 pr-6 text-center" style={{ color: '#c8890a' }}>{payg}</td>
                  <td className="py-2.5 text-center" style={{ color: '#1a8c5c' }}>{pro}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ── Tab: Privacy ──────────────────────────────────────────────────────────────
function PrivacyTab({ user }) {
  const [confirmText, setConfirmText] = useState('')
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleDelete = async () => {
    setLoading(true)
    try {
      await apiClient.delete('/auth/me')
      localStorage.removeItem('token')
      toast.success('Account deleted. Sorry to see you go.')
      navigate('/')
    } catch {
      toast.error('Failed to delete account. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">

      {/* Data we store */}
      <div>
        <h3 className="font-chalk text-lg font-semibold mb-3" style={{ color: '#3a2c10' }}>
          🗃️ Data we store
        </h3>
        <ul className="flex flex-col gap-2 text-sm font-sans" style={{ color: '#5a4a25' }}>
          {[
            'Your email address and hashed password',
            'Resumes you upload (stored encrypted)',
            'Optimization history and ATS scores',
            'CV builder drafts and polish results',
            'Job search history',
            'Payment records (no card details — handled by Stripe)',
          ].map(item => (
            <li key={item} className="flex items-start gap-2">
              <span className="mt-0.5 shrink-0" style={{ color: '#c8890a' }}>📍</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="chalk-divider" />

      {/* Export */}
      <div>
        <h3 className="font-chalk text-lg font-semibold mb-2" style={{ color: '#3a2c10' }}>
          📤 Export your data
        </h3>
        <p className="text-sm font-sans mb-3" style={{ color: '#7a6a40' }}>
          You can view all your optimization and CV history in the{' '}
          <Link to="/dashboard" className="underline underline-offset-2" style={{ color: '#8a5c10' }}>
            History
          </Link>{' '}
          section.
        </p>
      </div>

      <div className="chalk-divider" />

      {/* Danger zone */}
      <div
        className="rounded-lg p-5"
        style={{ background: 'rgba(192,57,43,0.06)', border: '2px dashed rgba(192,57,43,0.35)' }}
      >
        <h3 className="font-chalk text-lg font-semibold mb-2 flex items-center gap-2" style={{ color: '#c0392b' }}>
          <AlertTriangle size={18} /> Danger zone
        </h3>
        <p className="text-sm font-sans mb-4" style={{ color: '#7a3020' }}>
          Deleting your account is permanent and cannot be undone. All your resumes,
          history, and credits will be removed immediately.
        </p>

        {!showConfirm ? (
          <button
            type="button"
            onClick={() => setShowConfirm(true)}
            className="btn-chalk-outline px-4 py-2 text-sm"
            style={{ borderColor: '#c0392b55', color: '#c0392b' }}
          >
            🗑️ Delete my account
          </button>
        ) : (
          <div className="flex flex-col gap-3 max-w-sm">
            <p className="text-sm font-sans font-semibold" style={{ color: '#c0392b' }}>
              Type <strong>DELETE</strong> to confirm:
            </p>
            <input
              type="text"
              value={confirmText}
              onChange={e => setConfirmText(e.target.value)}
              placeholder="DELETE"
              className="chalk-input"
              autoComplete="off"
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleDelete}
                disabled={confirmText !== 'DELETE' || loading}
                className="btn-chalk px-4 py-2 text-sm"
                style={{
                  opacity: confirmText !== 'DELETE' ? 0.4 : 1,
                  background: confirmText === 'DELETE' ? 'rgba(192,57,43,0.85)' : undefined,
                }}
              >
                {loading ? <><Loader2 size={15} className="animate-spin" /> Deleting…</> : 'Confirm delete'}
              </button>
              <button
                type="button"
                onClick={() => { setShowConfirm(false); setConfirmText('') }}
                className="btn-chalk-outline px-4 py-2 text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Main ProfilePage ──────────────────────────────────────────────────────────
const TABS = [
  { key: 'account', label: 'Account', icon: User },
  { key: 'plan',    label: 'Plan & Usage', icon: CreditCard },
  { key: 'privacy', label: 'Privacy', icon: Shield },
]

export default function ProfilePage() {
  const { data: user, isLoading } = useCurrentUser()
  const logout = useLogout()
  const queryClient = useQueryClient()
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState('account')
  const [showPricing, setShowPricing] = useState(false)

  useEffect(() => {
    const payment = searchParams.get('payment')
    if (payment === 'cancelled') {
      toast('Payment cancelled — no charge made.', { icon: 'ℹ️' })
      setSearchParams({}, { replace: true })
    }
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="font-chalk text-2xl chalk-text animate-pulse">Loading…</span>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppNav user={user} onLogout={logout} />
      {user && !user.email_verified && <VerificationBanner email={user.email} />}

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-12">

        {/* Page header pinned card */}
        <div className="relative pt-5 mb-10">
          <Pin color="yellow" />
          <div className="paper-card-clean shadow-paper-lg" style={{ transform: 'rotate(-0.3deg)' }}>
            <div className="flex items-center gap-3 mb-1">
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                style={{ background: 'rgba(58,44,16,0.10)' }}
              >
                <User size={22} style={{ color: '#5a4a25' }} />
              </div>
              <div>
                <h1 className="font-chalk text-2xl font-bold" style={{ color: '#3a2c10' }}>
                  My Profile
                </h1>
                <p className="text-sm font-sans" style={{ color: '#8a7a50' }}>
                  {user?.email}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tab bar */}
        <div className="tab-bar mb-8">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={activeTab === key ? 'tab-note tab-note-active' : 'tab-note tab-note-inactive'}
            >
              <Icon size={14} className="inline-block mr-1.5 align-middle" />
              {label}
            </button>
          ))}
        </div>

        {/* Tab content pinned card */}
        <div className="relative pt-5">
          <Pin color={activeTab === 'account' ? 'blue' : activeTab === 'plan' ? 'green' : 'red'} />
          <div className="paper-card-clean shadow-paper-lg" style={{ transform: 'rotate(0.2deg)' }}>
            {activeTab === 'account' && <AccountTab user={user} />}
            {activeTab === 'plan'    && <PlanTab user={user} onUpgrade={() => setShowPricing(true)} onUserRefresh={() => queryClient.invalidateQueries({ queryKey: ['currentUser'] })} />}
            {activeTab === 'privacy' && <PrivacyTab user={user} />}
          </div>
        </div>

      </main>

      {showPricing && <PricingModal onClose={() => setShowPricing(false)} user={user} />}
    </div>
  )
}
