import { useState } from 'react'
import { X, Zap, CheckCircle, Loader2, CreditCard } from 'lucide-react'
import toast from 'react-hot-toast'
import apiClient from '../api/client'

// ── Tier config ────────────────────────────────────────────────────────────────
const TIERS = [
  {
    id:          'free',
    title:       'Free',
    price:       '$0',
    description: '3 optimizations to get started',
    features:    ['3 optimizations', 'ATS score', 'Cover letter', 'Keyword analysis'],
    cta:         null, // already on free tier
    disabled:    true,
  },
  {
    id:          'payg',
    title:       'Pay-as-you-go',
    price:       '$4',
    period:      '/ 10 credits',
    description: 'Buy credits, use anytime',
    features:    [
      '10 optimization credits',
      'ATS score',
      'Cover letter',
      'Keyword analysis',
      'Optimization history',
    ],
    cta:         'Buy 10 Credits — $4',
    type:        'payg',
    highlighted: true,
  },
  {
    id:          'pro',
    title:       'Pro',
    price:       '$14',
    period:      '/ month',
    description: 'Unlimited for active job seekers',
    features:    [
      'Unlimited optimizations',
      'Priority processing',
      'ATS score',
      'Cover letter',
      'Keyword analysis',
      'Full history',
      'Email support',
    ],
    cta:         'Subscribe — $14/mo',
    type:        'pro',
  },
]

// ── Single tier card ──────────────────────────────────────────────────────────
function TierCard({ tier, onSelect, loading }) {
  return (
    <div
      className={`relative rounded-2xl p-6 flex flex-col gap-5 border transition-all duration-150 ${
        tier.highlighted
          ? 'bg-blue-600 border-blue-500 shadow-xl shadow-blue-900/40'
          : 'bg-slate-800 border-slate-700'
      }`}
    >
      {tier.highlighted && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="bg-gradient-to-r from-amber-400 to-orange-400 text-slate-900 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
            Popular
          </span>
        </div>
      )}

      <div>
        <h3 className={`font-bold text-lg ${tier.highlighted ? 'text-white' : 'text-slate-100'}`}>
          {tier.title}
        </h3>
        <p className={`text-xs mt-0.5 ${tier.highlighted ? 'text-blue-200' : 'text-slate-400'}`}>
          {tier.description}
        </p>
      </div>

      <div className="flex items-end gap-1">
        <span className={`text-3xl font-extrabold ${tier.highlighted ? 'text-white' : 'text-slate-100'}`}>
          {tier.price}
        </span>
        {tier.period && (
          <span className={`mb-0.5 text-xs ${tier.highlighted ? 'text-blue-200' : 'text-slate-400'}`}>
            {tier.period}
          </span>
        )}
      </div>

      <ul className="flex flex-col gap-2">
        {tier.features.map((f) => (
          <li key={f} className="flex items-center gap-2 text-sm">
            <CheckCircle
              size={14}
              className={`shrink-0 ${tier.highlighted ? 'text-blue-200' : 'text-blue-400'}`}
            />
            <span className={tier.highlighted ? 'text-blue-100' : 'text-slate-300'}>{f}</span>
          </li>
        ))}
      </ul>

      {tier.cta ? (
        <button
          type="button"
          disabled={loading === tier.type}
          onClick={() => onSelect(tier)}
          className={`mt-auto py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            tier.highlighted
              ? 'bg-white text-blue-700 hover:bg-blue-50'
              : 'bg-blue-600 text-white hover:bg-blue-500'
          }`}
        >
          {loading === tier.type ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              Redirecting…
            </>
          ) : (
            <>
              <CreditCard size={15} />
              {tier.cta}
            </>
          )}
        </button>
      ) : (
        <div className="mt-auto py-2.5 rounded-xl text-sm font-medium text-center text-slate-500 bg-slate-700/50 border border-slate-700">
          Current plan
        </div>
      )}
    </div>
  )
}

// ── Main PricingModal ─────────────────────────────────────────────────────────
export default function PricingModal({ onClose }) {
  const [loading, setLoading] = useState(null)

  const handleSelect = async (tier) => {
    if (!tier.type) return
    setLoading(tier.type)
    try {
      const { data } = await apiClient.post('/payments/checkout', {
        type: tier.type,
      })
      if (data?.url) {
        window.location.href = data.url
      } else {
        toast.error('Could not start checkout. Please try again.')
      }
    } catch (err) {
      const msg = err.response?.data?.detail || 'Checkout failed. Please try again.'
      toast.error(msg)
    } finally {
      setLoading(null)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-auto scrollbar-thin shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center">
              <Zap size={16} className="text-blue-400" />
            </div>
            <div>
              <h2 className="font-bold text-slate-100">Upgrade your plan</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                You've used all your free optimizations
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition-colors p-1 rounded-lg hover:bg-slate-800"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tier cards */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-5">
          {TIERS.map((tier) => (
            <TierCard
              key={tier.id}
              tier={tier}
              onSelect={handleSelect}
              loading={loading}
            />
          ))}
        </div>

        <p className="text-center text-xs text-slate-600 pb-5">
          Payments processed securely via Stripe. Cancel anytime.
        </p>
      </div>
    </div>
  )
}
