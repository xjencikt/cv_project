import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  MapPin,
  Coins,
  LogOut,
  TrendingUp,
  Calendar,
  ChevronRight,
  Sparkles,
  Loader2,
} from 'lucide-react'
import clsx from 'clsx'
import { useCurrentUser, useLogout } from '../hooks/useAuth'
import { useOptimizationHistory, useOptimization } from '../hooks/useOptimize'
import ResultsView from './ResultsView'

// ── Format date ────────────────────────────────────────────────────────────────
function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day:   'numeric',
    year:  'numeric',
  })
}

// ── Score delta pill ───────────────────────────────────────────────────────────
function ScoreDelta({ before, after }) {
  const delta = Math.round((after ?? 0) - (before ?? 0))
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-slate-400 font-mono">{Math.round(before ?? 0)}%</span>
      <ChevronRight size={14} className="text-slate-600" />
      <span className="text-emerald-400 font-mono font-semibold">{Math.round(after ?? 0)}%</span>
      {delta !== 0 && (
        <span
          className={clsx(
            'text-xs font-bold px-1.5 py-0.5 rounded-md',
            delta > 0
              ? 'bg-emerald-900/50 text-emerald-400 border border-emerald-800'
              : 'bg-red-900/40 text-red-400 border border-red-800'
          )}
        >
          {delta > 0 ? '+' : ''}{delta}%
        </span>
      )}
    </div>
  )
}

// ── History card ───────────────────────────────────────────────────────────────
function HistoryCard({ item, onClick }) {
  const jobTitle =
    item.parsed_job?.title ?? item.job_title ?? 'Unknown Role'
  const company =
    item.parsed_job?.company ?? item.company ?? ''
  const before = item.ats_score_before ?? item.ats_score?.before ?? 0
  const after  = item.ats_score_after  ?? item.ats_score?.after  ?? 0

  return (
    <button
      type="button"
      onClick={() => onClick(item)}
      className="card w-full text-left hover:border-slate-600 hover:bg-slate-800/60 transition-all duration-150 flex flex-col gap-3 focus:outline-none focus:ring-2 focus:ring-blue-600"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-slate-200 leading-snug">{jobTitle}</p>
          {company && (
            <p className="text-sm text-slate-400 mt-0.5">{company}</p>
          )}
        </div>
        <ChevronRight size={16} className="text-slate-600 shrink-0 mt-1" />
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Calendar size={12} />
          {formatDate(item.created_at)}
        </div>
        <ScoreDelta before={before} after={after} />
      </div>
    </button>
  )
}

// ── Modal shell ────────────────────────────────────────────────────────────────
function ResultModal({ optimizationId, onClose }) {
  const { data, isLoading } = useOptimization(optimizationId)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-auto scrollbar-thin flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 sticky top-0 bg-slate-900 z-10">
          <h2 className="font-semibold text-slate-200 flex items-center gap-2">
            <TrendingUp size={18} className="text-blue-400" />
            Optimization Results
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition-colors text-sm font-medium"
          >
            Close
          </button>
        </div>
        <div className="p-6">
          {isLoading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-slate-400">
              <Loader2 size={20} className="animate-spin text-blue-400" />
              Loading results…
            </div>
          ) : data ? (
            <ResultsView result={data} />
          ) : (
            <p className="text-center text-slate-500 py-16">Could not load results.</p>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Empty state ────────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="col-span-full flex flex-col items-center justify-center gap-4 py-24 text-center">
      <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center">
        <Sparkles size={28} className="text-slate-600" />
      </div>
      <div>
        <h3 className="text-lg font-semibold text-slate-400">No optimizations yet</h3>
        <p className="mt-1 text-sm text-slate-600 max-w-xs mx-auto">
          Start your first optimization to see your results here.
        </p>
      </div>
      <Link to="/app" className="btn-primary mt-2">
        <Sparkles size={16} />
        Start your first one
      </Link>
    </div>
  )
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { data: user } = useCurrentUser()
  const { data: history, isLoading } = useOptimizationHistory()
  const logout = useLogout()
  const [selectedId, setSelectedId] = useState(null)

  const credits = user?.credits_remaining ?? 0
  const items   = history ?? []

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="sticky top-0 z-40 board-frame">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-1.5">
              <MapPin size={18} style={{ color: '#e63946' }} />
              <span className="font-chalk text-xl font-bold chalk-text">TackBoard</span>
            </Link>
            <span className="text-chalk-dim opacity-30">|</span>
            <Link to="/app" className="text-sm text-chalk-dim hover:text-chalk transition-colors font-sans">
              Optimizer
            </Link>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-1.5 text-sm text-chalk-dim hover:text-chalk transition-colors font-sans"
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Header row */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-100">My Optimizations</h1>
            <p className="text-slate-400 text-sm mt-1">
              Your full optimization history
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Credits badge */}
            <div className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-800 border border-slate-700 text-sm">
              <Coins size={15} className={credits > 0 ? 'text-amber-400' : 'text-red-400'} />
              <span className={credits > 0 ? 'text-slate-200' : 'text-red-400'}>
                {credits} credit{credits !== 1 ? 's' : ''} remaining
              </span>
            </div>

            <Link to="/app" className="btn-primary text-sm">
              <Sparkles size={15} />
              New Optimization
            </Link>
          </div>
        </div>

        {/* Upgrade prompt */}
        {credits < 1 && (
          <div className="mb-6 flex items-center justify-between gap-4 px-5 py-4 rounded-xl bg-amber-950/40 border border-amber-800 text-amber-300">
            <p className="text-sm font-medium">
              You've used all your free optimizations. Upgrade to continue.
            </p>
            <Link
              to="/app"
              className="shrink-0 px-4 py-2 rounded-lg bg-amber-500 text-slate-900 text-sm font-bold hover:bg-amber-400 transition-colors"
            >
              Upgrade
            </Link>
          </div>
        )}

        {/* Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center gap-3 py-24 text-slate-400">
            <Loader2 size={20} className="animate-spin text-blue-400" />
            Loading history…
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.length === 0 ? (
              <EmptyState />
            ) : (
              items.map((item) => (
                <HistoryCard
                  key={item.id}
                  item={item}
                  onClick={(it) => setSelectedId(it.id)}
                />
              ))
            )}
          </div>
        )}
      </main>

      {/* Results modal */}
      {selectedId && (
        <ResultModal
          optimizationId={selectedId}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  )
}
