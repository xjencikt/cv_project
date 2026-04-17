import { useState } from 'react'
import { useCurrentUser, useLogout } from '../hooks/useAuth'
import UploadForm from '../components/UploadForm'
import ResultsView from '../components/ResultsView'
import PricingModal from '../components/PricingModal'
import VerificationBanner from '../components/VerificationBanner'
import AppNav from '../components/AppNav'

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

// ── Empty results placeholder ─────────────────────────────────────────────────
function ResultsPlaceholder() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-4 text-center px-8 py-16">
      <div className="text-6xl opacity-30">📋</div>
      <div>
        <h3 className="font-chalk text-2xl font-semibold text-chalk-dim">Nothing pinned yet</h3>
        <p className="mt-2 text-sm text-chalk-dim opacity-60 max-w-xs font-sans">
          Upload your resume and paste a job description, then click
          "Optimize" to see AI-powered suggestions pinned here.
        </p>
      </div>
    </div>
  )
}

// ── Main AppPage ──────────────────────────────────────────────────────────────
export default function AppPage() {
  const { data: user, isLoading: userLoading } = useCurrentUser()
  const logout = useLogout()
  const [result, setResult] = useState(null)
  const [showPricing, setShowPricing] = useState(false)

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="font-chalk text-2xl chalk-text animate-pulse">Loading the board…</span>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppNav user={user} onLogout={logout} />
      {user && !user.email_verified && <VerificationBanner email={user.email} />}

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-12">

        {/* Out-of-credits chalk warning */}
        {user && user.credits === 0 && (
          <div className="mb-8 px-5 py-3.5 rounded flex items-center justify-between gap-4"
            style={{ background: 'rgba(245,217,78,0.08)', border: '2px dashed rgba(245,217,78,0.4)' }}>
            <p className="font-chalk text-chalk-yellow text-base">
              🚫 You've used all your free lessons!
            </p>
            <button
              type="button"
              onClick={() => setShowPricing(true)}
              className="btn-chalk text-sm px-4 py-2 shrink-0"
            >
              Get more credits
            </button>
          </div>
        )}

        {/* Two-column: pinned papers side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">

          {/* Left paper — Your Resume */}
          <div className="relative pt-5">
            <Pin color="red" />
            <div className="paper-card-clean shadow-paper-lg"
              style={{ transform: 'rotate(-0.5deg)' }}>
              <h2 className="font-chalk text-2xl font-bold mb-5" style={{ color: '#3a2c10' }}>
                📄 Your Resume
              </h2>
              <UploadForm
                onResult={setResult}
                onOutOfCredits={() => setShowPricing(true)}
                creditsRemaining={user?.credits ?? 0}
              />
            </div>
          </div>

          {/* Right paper — Results */}
          <div className="relative pt-5">
            <Pin color={result ? 'green' : 'blue'} />
            <div className="paper-card-clean shadow-paper-lg min-h-[500px] flex flex-col"
              style={{ transform: 'rotate(0.4deg)' }}>
              <h2 className="font-chalk text-2xl font-bold mb-5" style={{ color: '#3a2c10' }}>
                {result ? '✅ Optimization Results' : '📋 Results'}
              </h2>
              <div className="flex-1 overflow-auto scrollbar-thin">
                {result ? <ResultsView result={result} /> : <ResultsPlaceholder />}
              </div>
            </div>
          </div>

        </div>
      </main>

      {showPricing && <PricingModal onClose={() => setShowPricing(false)} user={user} />}
    </div>
  )
}
