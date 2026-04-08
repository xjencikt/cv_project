import { Suspense, lazy, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Coins, LogOut, Calendar, ChevronRight, Sparkles, Loader2, FileText, Search, Briefcase, ExternalLink } from 'lucide-react'
import { useCurrentUser, useLogout } from '../hooks/useAuth'
import { useOptimizationHistory, useOptimization } from '../hooks/useOptimize'
import { useCVPolishHistory, useCVPolishDetail } from '../hooks/useCVHistory'
import { useJobHistory, useJobHistoryDetail } from '../hooks/useJobHistory'

// Lazy so a crash inside never blanks the whole page
const ResultsView = lazy(() => import('./ResultsView'))

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmt(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// ── Shared card shell ─────────────────────────────────────────────────────────
function HistoryCard({ title, subtitle, date, right, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="paper-card-clean text-left flex flex-col gap-3 w-full transition-all duration-150"
      style={{ outline: 'none' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 16px 36px rgba(0,0,0,0.6)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-chalk font-semibold text-base truncate" style={{ color: '#2c2416' }}>{title}</p>
          {subtitle && <p className="text-xs mt-0.5 truncate" style={{ color: '#7a6a40' }}>{subtitle}</p>}
        </div>
        <ChevronRight size={15} style={{ color: '#b0a070', flexShrink: 0, marginTop: 2 }} />
      </div>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 text-xs" style={{ color: '#a09060' }}>
          <Calendar size={11} />{date}
        </div>
        {right}
      </div>
    </button>
  )
}

// ── Score delta pill ──────────────────────────────────────────────────────────
function ScoreDelta({ before, after }) {
  const delta = Math.round((after ?? 0) - (before ?? 0))
  return (
    <div className="flex items-center gap-1.5 font-chalk text-sm">
      <span style={{ color: '#a09060' }}>{Math.round(before ?? 0)}%</span>
      <span style={{ color: '#7a6a40' }}>→</span>
      <span style={{ color: '#4ade80', fontWeight: 600 }}>{Math.round(after ?? 0)}%</span>
      {delta !== 0 && (
        <span style={{
          fontSize: 11, fontWeight: 700, padding: '1px 5px', borderRadius: 4,
          background: delta > 0 ? 'rgba(74,222,128,0.15)' : 'rgba(248,113,113,0.15)',
          border: `1px solid ${delta > 0 ? 'rgba(74,222,128,0.4)' : 'rgba(248,113,113,0.4)'}`,
          color: delta > 0 ? '#4ade80' : '#f87171',
        }}>{delta > 0 ? '+' : ''}{delta}%</span>
      )}
    </div>
  )
}

// ── Modal shell ───────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(4px)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="w-full max-w-4xl max-h-[88vh] overflow-auto rounded-sm flex flex-col"
        style={{ background: '#fef8e8', border: '1px solid #d4c8a0', boxShadow: '0 24px 60px rgba(0,0,0,0.75)' }}>
        <div className="flex items-center justify-between px-6 py-4 sticky top-0"
          style={{ background: '#fef8e8', borderBottom: '1px solid #d4c8a0' }}>
          <h2 className="font-chalk text-xl font-bold" style={{ color: '#2c2416' }}>{title}</h2>
          <button type="button" onClick={onClose} className="font-chalk text-sm" style={{ color: '#7a6a40' }}>✕ Close</button>
        </div>
        <div className="p-6 flex-1 overflow-auto">{children}</div>
      </div>
    </div>
  )
}

// ── Optimizer detail modal ────────────────────────────────────────────────────
function OptimizerModal({ id, onClose }) {
  const { data, isLoading } = useOptimization(id)
  return (
    <Modal title="📊 ATS Optimization Result" onClose={onClose}>
      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-16" style={{ color: '#7a6a40' }}>
          <Loader2 size={20} className="animate-spin" />Loading…
        </div>
      ) : data ? (
        <Suspense fallback={<div className="py-8 text-center font-sans" style={{ color: '#7a6a40' }}>Loading results view…</div>}>
          <ResultsView result={data.result_json ?? {}} />
        </Suspense>
      ) : (
        <p className="text-center py-16 font-sans" style={{ color: '#a09060' }}>Could not load result.</p>
      )}
    </Modal>
  )
}

// ── CV Polish detail modal ────────────────────────────────────────────────────
function CVPolishModal({ id, onClose }) {
  const { data, isLoading } = useCVPolishDetail(id)
  const result = data?.result ?? {}
  const input = data?.cv_input ?? {}

  return (
    <Modal title="✏️ CV Polish Result" onClose={onClose}>
      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-16" style={{ color: '#7a6a40' }}>
          <Loader2 size={20} className="animate-spin" />Loading…
        </div>
      ) : data ? (
        <div className="flex flex-col gap-6">
          {/* Summary */}
          {result.polished_summary && (
            <div>
              <h3 className="font-chalk text-lg font-semibold mb-2" style={{ color: '#2c2416' }}>Polished Summary</h3>
              <div className="rounded px-4 py-3 font-sans text-sm leading-relaxed"
                style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.3)', color: '#1a3820' }}>
                {result.polished_summary}
              </div>
            </div>
          )}

          {/* Experience bullets */}
          {(result.polished_experience ?? []).length > 0 && (
            <div>
              <h3 className="font-chalk text-lg font-semibold mb-3" style={{ color: '#2c2416' }}>Polished Experience</h3>
              <div className="flex flex-col gap-4">
                {result.polished_experience.map((exp) => {
                  const original = (input.experience ?? []).find(e => e.id === exp.id)
                  return (
                    <div key={exp.id} className="rounded px-4 py-3"
                      style={{ background: '#fef3e0', border: '1px solid #d4c8a0' }}>
                      {original && (
                        <p className="font-chalk font-semibold text-sm mb-2" style={{ color: '#4a3820' }}>
                          {original.title}{original.company ? ` · ${original.company}` : ''}
                        </p>
                      )}
                      <ul className="flex flex-col gap-1">
                        {(exp.bullets ?? []).map((b, i) => (
                          <li key={i} className="flex gap-2 font-sans text-sm" style={{ color: '#2c2416' }}>
                            <span style={{ color: '#2a7a4a', flexShrink: 0 }}>•</span>{b}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="text-center py-16 font-sans" style={{ color: '#a09060' }}>Could not load result.</p>
      )}
    </Modal>
  )
}

// ── Job search detail modal ───────────────────────────────────────────────────
const FLAG_MAP = {
  gb: '🇬🇧', us: '🇺🇸', au: '🇦🇺', ca: '🇨🇦', de: '🇩🇪',
  fr: '🇫🇷', nl: '🇳🇱', nz: '🇳🇿', za: '🇿🇦', in: '🇮🇳',
  sg: '🇸🇬', at: '🇦🇹', be: '🇧🇪', ch: '🇨🇭',
}

function ScoreBar({ score }) {
  const color = score >= 60 ? '#16a34a' : score >= 35 ? '#d97706' : '#dc2626'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: '#e7e0d0' }}>
        <div className="h-full rounded-full" style={{ width: `${score}%`, background: color }} />
      </div>
      <span className="text-xs font-bold font-sans shrink-0" style={{ color }}>{score}%</span>
    </div>
  )
}

function JobSearchModal({ id, onClose }) {
  const { data, isLoading } = useJobHistoryDetail(id)

  return (
    <Modal title="🔍 Job Search Results" onClose={onClose}>
      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-16" style={{ color: '#7a6a40' }}>
          <Loader2 size={20} className="animate-spin" />Loading…
        </div>
      ) : data ? (
        <div className="flex flex-col gap-4">
          <p className="text-xs font-sans" style={{ color: '#7a6a40' }}>
            Searched in {data.towns.map(t => `${FLAG_MAP[t.country] ?? ''} ${t.city}`).join(', ')} · {data.jobs_count} jobs found
          </p>
          {data.jobs.length === 0 ? (
            <p className="text-center py-12 font-sans" style={{ color: '#a09060' }}>No jobs were recorded for this search.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {data.jobs.map((job, i) => (
                <div key={job.url ?? i} className="rounded p-4 flex flex-col gap-2"
                  style={{ background: '#fef3e0', border: '1px solid #d4c8a0' }}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-chalk font-semibold text-sm leading-tight" style={{ color: '#2c2416' }}>{job.title}</p>
                      <p className="text-xs mt-0.5 font-sans" style={{ color: '#7a6a40' }}>
                        {job.company} · {job.location}
                        {job.salary && <span style={{ color: '#2a7a4a' }}> · {job.salary}</span>}
                      </p>
                    </div>
                    <a href={job.url} target="_blank" rel="noopener noreferrer"
                      className="shrink-0 text-xs font-medium px-2 py-1 rounded font-sans flex items-center gap-1"
                      style={{ background: '#1a3828', color: '#e8e4d9' }}>
                      Apply <ExternalLink size={10} />
                    </a>
                  </div>
                  <ScoreBar score={job.match_score} />
                  <p className="text-xs font-sans leading-relaxed line-clamp-3" style={{ color: '#5a4a2a' }}>{job.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="text-center py-16 font-sans" style={{ color: '#a09060' }}>Could not load results.</p>
      )}
    </Modal>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState({ type }) {
  const isCV = type === 'cv'
  return (
    <div className="col-span-full flex flex-col items-center justify-center gap-6 py-20 text-center">
      <div className="font-chalk text-5xl opacity-20">{isCV ? '✏️' : '📊'}</div>
      <div>
        <h3 className="font-chalk text-2xl chalk-text">No {isCV ? 'CV polishes' : 'optimizations'} yet</h3>
        <p className="mt-2 text-chalk-dim font-sans text-sm max-w-xs mx-auto">
          {isCV
            ? 'Use the CV Builder to polish your resume and your history will appear here.'
            : 'Upload a resume and paste a job description in the Optimizer to see your ATS scores here.'}
        </p>
      </div>
      <div className="flex flex-wrap gap-3 justify-center">
        <Link to={isCV ? '/cv' : '/app'} className="btn-chalk">
          {isCV ? <FileText size={15} /> : <Sparkles size={15} />}
          {isCV ? 'Go to CV Builder' : 'Go to Optimizer'}
        </Link>
        <Link to="/" className="btn-chalk-outline">← Home</Link>
      </div>
    </div>
  )
}

// ── Flag map for job search history ──────────────────────────────────────────
const FLAG = {
  gb: '🇬🇧', us: '🇺🇸', au: '🇦🇺', ca: '🇨🇦', de: '🇩🇪',
  fr: '🇫🇷', nl: '🇳🇱', nz: '🇳🇿', za: '🇿🇦', in: '🇮🇳',
  sg: '🇸🇬', at: '🇦🇹', be: '🇧🇪', ch: '🇨🇭',
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { data: user } = useCurrentUser()
  const { data: optimizations, isLoading: loadingOpt } = useOptimizationHistory()
  const { data: cvPolishes, isLoading: loadingCV } = useCVPolishHistory()
  const { data: jobSearches, isLoading: loadingJobs } = useJobHistory()
  const logout = useLogout()

  const [tab, setTab] = useState('cv')
  const [selectedOptId, setSelectedOptId] = useState(null)
  const [selectedCVId, setSelectedCVId] = useState(null)
  const [selectedJobId, setSelectedJobId] = useState(null)

  const credits = user?.credits ?? 0
  const optItems = optimizations ?? []
  const cvItems  = cvPolishes ?? []
  const jobItems = jobSearches ?? []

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
            <Link to="/app" className="flex items-center gap-1.5 text-sm text-chalk-dim hover:text-chalk transition-colors font-sans">
              <Sparkles size={13} />Optimizer
            </Link>
            <Link to="/cv" className="flex items-center gap-1.5 text-sm text-chalk-dim hover:text-chalk transition-colors font-sans">
              <FileText size={13} />Build CV
            </Link>
            <Link to="/jobs" className="flex items-center gap-1.5 text-sm text-chalk-dim hover:text-chalk transition-colors font-sans">
              <Search size={13} />Find jobs
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <div className={`credit-badge ${credits < 1 ? 'credit-badge-empty' : ''}`}>
              <Coins size={13} />{credits} credit{credits !== 1 ? 's' : ''}
            </div>
            <button type="button" onClick={logout}
              className="flex items-center gap-1.5 text-sm text-chalk-dim hover:text-chalk transition-colors font-sans">
              <LogOut size={14} />Leave
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="font-chalk text-4xl font-bold chalk-text mb-2">History 📋</h1>
        <p className="text-chalk-dim font-sans text-sm mb-8">Everything you've built and optimized</p>

        {/* Tab switcher */}
        <div className="flex gap-1 mb-8">
          {[
            { id: 'cv',   label: '✏️ CV Polishes',    count: cvItems.length },
            { id: 'opt',  label: '📊 ATS Optimizer',  count: optItems.length },
            { id: 'jobs', label: '🔍 Job Searches',   count: jobItems.length },
          ].map(t => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)}
              className="px-5 py-2.5 rounded-t font-chalk text-sm font-semibold transition-all duration-150"
              style={{
                background: tab === t.id ? 'rgba(245,217,78,0.15)' : 'transparent',
                color: tab === t.id ? '#f5d94e' : '#a09060',
                borderBottom: tab === t.id ? '2px solid #f5d94e' : '2px solid transparent',
              }}>
              {t.label}
              {t.count > 0 && (
                <span className="ml-2 text-xs px-1.5 py-0.5 rounded-full"
                  style={{ background: 'rgba(245,217,78,0.15)', color: '#f5d94e' }}>{t.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* CV Polish tab */}
        {tab === 'cv' && (
          loadingCV ? (
            <div className="flex items-center justify-center gap-2 py-24 text-chalk-dim font-sans">
              <Loader2 size={18} className="animate-spin" style={{ color: '#f5d94e' }} />Loading…
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {cvItems.length === 0 ? <EmptyState type="cv" /> : cvItems.map(item => (
                <HistoryCard
                  key={item.id}
                  title={item.name || 'Untitled CV'}
                  subtitle={item.polished_summary ? `"${item.polished_summary.slice(0, 60)}…"` : null}
                  date={fmt(item.created_at)}
                  right={<span className="font-chalk text-xs" style={{ color: '#2a7a4a' }}>✏️ Polished</span>}
                  onClick={() => setSelectedCVId(item.id)}
                />
              ))}
            </div>
          )
        )}

        {/* Optimizer tab */}
        {tab === 'opt' && (
          loadingOpt ? (
            <div className="flex items-center justify-center gap-2 py-24 text-chalk-dim font-sans">
              <Loader2 size={18} className="animate-spin" style={{ color: '#f5d94e' }} />Loading…
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {optItems.length === 0 ? <EmptyState type="opt" /> : optItems.map(item => (
                <HistoryCard
                  key={item.id}
                  title={item.parsed_job?.title ?? item.job_title ?? 'Unknown Role'}
                  subtitle={item.parsed_job?.company ?? item.company ?? null}
                  date={fmt(item.created_at)}
                  right={<ScoreDelta
                    before={item.ats_score_before ?? item.ats_score?.before ?? 0}
                    after={item.ats_score_after ?? item.ats_score?.after ?? 0}
                  />}
                  onClick={() => setSelectedOptId(item.id)}
                />
              ))}
            </div>
          )
        )}
        {/* Job Searches tab */}
        {tab === 'jobs' && (
          loadingJobs ? (
            <div className="flex items-center justify-center gap-2 py-24 text-chalk-dim font-sans">
              <Loader2 size={18} className="animate-spin" style={{ color: '#f5d94e' }} />Loading…
            </div>
          ) : jobItems.length === 0 ? (
            <div className="col-span-full flex flex-col items-center justify-center gap-6 py-20 text-center">
              <div className="font-chalk text-5xl opacity-20">🔍</div>
              <div>
                <h3 className="font-chalk text-2xl chalk-text">No job searches yet</h3>
                <p className="mt-2 text-chalk-dim font-sans text-sm max-w-xs mx-auto">
                  Paste your CV and pick some cities to find matching jobs.
                </p>
              </div>
              <Link to="/jobs" className="btn-chalk">
                <Search size={15} /> Find Jobs
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {jobItems.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedJobId(item.id)}
                  className="paper-card-clean flex flex-col gap-3 text-left w-full transition-all duration-150"
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 16px 36px rgba(0,0,0,0.6)' }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-chalk font-semibold text-base" style={{ color: '#2c2416' }}>
                        Job Search
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: '#7a6a40' }}>
                        {item.towns.map(t => `${FLAG[t.country] ?? ''} ${t.city}`).join(' · ')}
                      </p>
                    </div>
                    <span className="font-chalk text-sm shrink-0" style={{ color: '#2a7a4a' }}>
                      {item.jobs_count} jobs
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-auto pt-1">
                    <div className="flex items-center gap-1 text-xs" style={{ color: '#a09060' }}>
                      <Calendar size={11} />{fmt(item.created_at)}
                    </div>
                    <span className="flex items-center gap-1 text-xs font-medium font-sans" style={{ color: '#8a5c10' }}>
                      View results <ChevronRight size={11} />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )
        )}
      </main>

      {selectedOptId && <OptimizerModal  id={selectedOptId} onClose={() => setSelectedOptId(null)} />}
      {selectedCVId  && <CVPolishModal   id={selectedCVId}  onClose={() => setSelectedCVId(null)}  />}
      {selectedJobId && <JobSearchModal  id={selectedJobId} onClose={() => setSelectedJobId(null)} />}
    </div>
  )
}
