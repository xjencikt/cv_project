import { useState } from 'react'
import { X, CheckCircle, Loader2, CreditCard, MailCheck, MapPin, Zap } from 'lucide-react'
import toast from 'react-hot-toast'
import apiClient from '../api/client'

// ── Tier config ────────────────────────────────────────────────────────────────
const TIERS = [
  {
    id:          'free',
    title:       'Free',
    price:       '$0',
    description: '3 optimizations to get started',
    pinColor:    'red',
    features:    ['3 optimization credits', 'ATS score', 'Cover letter', 'Keyword analysis', 'CV builder', 'Job search'],
    cta:         null,
  },
  {
    id:          'payg',
    title:       'Pay-as-you-go',
    price:       '$4',
    period:      '/ 10 credits',
    description: 'Top up whenever you need',
    pinColor:    'yellow',
    features:    ['10 optimization credits', 'ATS score', 'Cover letter', 'Keyword analysis', 'Optimization history'],
    cta:         'Buy 10 Credits — $4',
    product:     'payg',
    highlight:   true,
  },
  {
    id:          'pro',
    title:       'Pro',
    price:       '$14',
    period:      '/ month',
    description: 'Unlimited for active job seekers',
    pinColor:    'green',
    features:    ['Unlimited optimizations', 'Priority processing', 'ATS score', 'Cover letter', 'Full history', 'Email support'],
    cta:         'Go Pro — $14/mo',
    product:     'pro',
  },
]

const PIN_BG = {
  red:    'radial-gradient(circle at 38% 35%, #ff8080, #cc1111)',
  yellow: 'radial-gradient(circle at 38% 35%, #f9d97a, #c8890a)',
  green:  'radial-gradient(circle at 38% 35%, #5fe8b0, #1a8c5c)',
  blue:   'radial-gradient(circle at 38% 35%, #6eb5d4, #2a6e9a)',
}

// ── Pin decoration ────────────────────────────────────────────────────────────
function Pin({ color = 'red' }) {
  return (
    <div
      className="absolute -top-4 left-1/2 -translate-x-1/2 z-10 w-7 h-7 rounded-full flex items-center justify-center"
      style={{ background: PIN_BG[color], boxShadow: '0 4px 8px rgba(0,0,0,0.55), inset 0 1px 2px rgba(255,255,255,0.25)' }}
    >
      <div className="w-2.5 h-2.5 rounded-full"
        style={{ background: 'radial-gradient(circle at 40% 40%, rgba(255,255,255,0.6), rgba(255,255,255,0.1))' }} />
    </div>
  )
}

// ── Single tier card ──────────────────────────────────────────────────────────
function TierCard({ tier, onSelect, loading, currentPlan }) {
  const isCurrent = tier.id === currentPlan
  const isLoading = loading === tier.product

  return (
    <div className="relative pt-5">
      <Pin color={tier.pinColor} />
      <div
        className="paper-card-clean flex flex-col gap-4 h-full"
        style={tier.highlight ? {
          boxShadow: '0 12px 30px rgba(0,0,0,0.55), 0 4px 8px rgba(0,0,0,0.35), inset 0 0 0 2px rgba(245,217,78,0.4)',
        } : {}}
      >
        {tier.highlight && (
          <div className="absolute top-6 right-4">
            <span className="font-chalk text-xs px-2 py-0.5 rounded-full"
              style={{ background: 'rgba(245,217,78,0.2)', border: '1px dashed rgba(245,217,78,0.6)', color: '#9a7a00' }}>
              Popular
            </span>
          </div>
        )}

        {/* Title + price */}
        <div>
          <h3 className="font-chalk text-xl font-bold" style={{ color: '#2c2416' }}>{tier.title}</h3>
          <p className="text-xs font-sans mt-0.5" style={{ color: '#8a7a50' }}>{tier.description}</p>
          <div className="flex items-end gap-1 mt-3">
            <span className="font-chalk text-4xl font-bold" style={{ color: '#2c2416' }}>{tier.price}</span>
            {tier.period && (
              <span className="mb-1 text-xs font-sans" style={{ color: '#8a7a50' }}>{tier.period}</span>
            )}
          </div>
        </div>

        {/* Features */}
        <ul className="flex flex-col gap-1.5 flex-1">
          {tier.features.map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm font-sans" style={{ color: '#3a2c10' }}>
              <CheckCircle size={13} className="shrink-0" style={{ color: '#2a9d6a' }} />
              {f}
            </li>
          ))}
        </ul>

        {/* CTA */}
        {isCurrent ? (
          <div className="py-2 text-center text-sm font-chalk font-semibold rounded"
            style={{ background: 'rgba(58,44,16,0.06)', color: '#8a7a50', border: '1px dashed rgba(58,44,16,0.2)' }}>
            ✓ Current plan
          </div>
        ) : tier.cta ? (
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onSelect(tier)}
            className={tier.highlight ? 'btn-chalk' : 'btn-paper'}
            style={{ justifyContent: 'center' }}
          >
            {isLoading ? (
              <><Loader2 size={14} className="animate-spin" /> Redirecting…</>
            ) : (
              <><CreditCard size={14} /> {tier.cta}</>
            )}
          </button>
        ) : null}
      </div>
    </div>
  )
}

// ── Main PricingModal ─────────────────────────────────────────────────────────
export default function PricingModal({ onClose, user }) {
  const [loading, setLoading] = useState(null)
  const [resending, setResending] = useState(false)

  const currentPlan = user?.plan ?? 'free'

  const handleSelect = async (tier) => {
    if (!tier.product) return

    if (user && !user.email_verified) {
      toast.error('Please verify your email before purchasing.')
      return
    }

    setLoading(tier.product)
    try {
      const { data } = await apiClient.post('/payments/checkout', {
        product: tier.product,
      })
      const url = data?.checkout_url || data?.url
      if (url) {
        window.location.href = url
      } else {
        toast.error('Could not start checkout. Please try again.')
      }
    } catch (err) {
      const detail = err.response?.data?.detail
      const msg = typeof detail === 'object' ? detail?.message : detail
      toast.error(msg || 'Checkout failed. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  const handleResend = async () => {
    setResending(true)
    try {
      await apiClient.post('/auth/resend-verification')
      toast.success('Verification email sent — check your inbox.')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Could not send email.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(8,21,11,0.82)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="w-full max-w-3xl max-h-[90vh] overflow-auto scrollbar-thin rounded-sm"
        style={{ background: '#1c3d29' }}>

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-6 py-5"
          style={{ borderBottom: '2px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-3">
            <MapPin size={18} style={{ color: '#e63946' }} />
            <div>
              <h2 className="font-chalk text-xl font-bold chalk-text">Get more credits</h2>
              <p className="text-xs font-sans text-chalk-dim mt-0.5">
                Top up or go unlimited — paid via Stripe
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose}
            className="text-chalk-dim hover:text-chalk transition-colors p-1 rounded"
            aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {/* ── Email verification notice ── */}
        {user && !user.email_verified && (
          <div className="mx-6 mt-5 flex items-center justify-between gap-3 px-4 py-3 rounded font-sans text-sm"
            style={{ background: 'rgba(245,217,78,0.1)', border: '1px dashed rgba(245,217,78,0.4)', color: '#c8a820' }}>
            <div className="flex items-center gap-2">
              <MailCheck size={15} className="shrink-0" />
              <span>Verify your email to unlock purchases.</span>
            </div>
            <button type="button" onClick={handleResend} disabled={resending}
              className="shrink-0 text-xs px-3 py-1.5 rounded transition-colors disabled:opacity-50"
              style={{ background: 'rgba(245,217,78,0.12)', border: '1px solid rgba(245,217,78,0.4)', color: '#c8a820' }}>
              {resending ? <Loader2 size={12} className="animate-spin inline" /> : 'Resend email'}
            </button>
          </div>
        )}

        {/* ── Tier cards ── */}
        <div className="p-6 pt-8 grid grid-cols-1 sm:grid-cols-3 gap-10">
          {TIERS.map((tier) => (
            <TierCard
              key={tier.id}
              tier={tier}
              onSelect={handleSelect}
              loading={loading}
              currentPlan={currentPlan}
            />
          ))}
        </div>

        <p className="text-center text-xs text-chalk-dim opacity-50 pb-5 font-sans">
          Payments processed securely via Stripe · Cancel subscription anytime
        </p>
      </div>
    </div>
  )
}
