import { useState, useRef, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, LayoutDashboard, LogOut, FileText, Search, X, ExternalLink, Briefcase, Building2, Upload } from 'lucide-react'
import { useCurrentUser, useLogout } from '../hooks/useAuth'
import { useMatchJobs } from '../hooks/useJobs'
import toast from 'react-hot-toast'

// ── Nav ───────────────────────────────────────────────────────────────────────
function AppNav({ user, onLogout }) {
  return (
    <header className="sticky top-0 z-40 board-frame">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-1.5">
            <MapPin size={18} style={{ color: '#e63946' }} />
            <span className="font-chalk text-xl font-bold chalk-text">TackBoard</span>
          </Link>
          <span className="text-chalk-dim opacity-30">|</span>
          <Link to="/app" className="flex items-center gap-1.5 text-sm text-chalk-dim hover:text-chalk transition-colors font-sans">
            <FileText size={14} /> Optimizer
          </Link>
          <Link to="/cv" className="flex items-center gap-1.5 text-sm text-chalk-dim hover:text-chalk transition-colors font-sans">
            <FileText size={14} /> Build CV
          </Link>
          <Link to="/dashboard" className="flex items-center gap-1.5 text-sm text-chalk-dim hover:text-chalk transition-colors font-sans">
            <LayoutDashboard size={14} /> History
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <div className="credit-badge">📌 {user?.credits ?? 0} credits</div>
          {user?.email && <span className="text-sm text-chalk-dim opacity-60 hidden sm:block font-sans">{user.email}</span>}
          <button onClick={onLogout} className="flex items-center gap-1.5 text-sm text-chalk-dim hover:text-chalk transition-colors font-sans">
            <LogOut size={14} /><span className="hidden sm:inline">Leave</span>
          </button>
        </div>
      </div>
    </header>
  )
}

// ── Country options ───────────────────────────────────────────────────────────
const COUNTRIES = [
  { code: 'gb', label: '🇬🇧 United Kingdom' },
  { code: 'us', label: '🇺🇸 United States' },
  { code: 'au', label: '🇦🇺 Australia' },
  { code: 'ca', label: '🇨🇦 Canada' },
  { code: 'de', label: '🇩🇪 Germany' },
  { code: 'fr', label: '🇫🇷 France' },
  { code: 'nl', label: '🇳🇱 Netherlands' },
  { code: 'nz', label: '🇳🇿 New Zealand' },
  { code: 'za', label: '🇿🇦 South Africa' },
  { code: 'in', label: '🇮🇳 India' },
  { code: 'sg', label: '🇸🇬 Singapore' },
  { code: 'at', label: '🇦🇹 Austria' },
  { code: 'be', label: '🇧🇪 Belgium' },
  { code: 'ch', label: '🇨🇭 Switzerland' },
]

const FLAG = Object.fromEntries(COUNTRIES.map(c => [c.code, c.label.split(' ')[0]]))

// ── City suggestions per country ──────────────────────────────────────────────
const CITIES = {
  gb: ['London','Manchester','Birmingham','Leeds','Glasgow','Sheffield','Liverpool','Edinburgh','Bristol','Cardiff','Newcastle','Nottingham','Leicester','Coventry','Bradford','Belfast','Brighton','Southampton','Oxford','Cambridge','Reading','Milton Keynes','Derby','Wolverhampton','Sunderland'],
  us: ['New York','Los Angeles','Chicago','Houston','Phoenix','Philadelphia','San Antonio','San Diego','Dallas','San Jose','Austin','Jacksonville','Fort Worth','Columbus','Charlotte','San Francisco','Indianapolis','Seattle','Denver','Nashville','Oklahoma City','El Paso','Washington','Las Vegas','Boston','Portland','Atlanta','Miami','Minneapolis','Tampa'],
  au: ['Sydney','Melbourne','Brisbane','Perth','Adelaide','Gold Coast','Newcastle','Canberra','Wollongong','Hobart','Geelong','Townsville','Cairns','Darwin','Toowoomba'],
  ca: ['Toronto','Montreal','Vancouver','Calgary','Edmonton','Ottawa','Winnipeg','Quebec City','Hamilton','Kitchener','London','Victoria','Halifax','Oshawa','Windsor'],
  de: ['Berlin','Hamburg','Munich','Cologne','Frankfurt','Stuttgart','Düsseldorf','Leipzig','Dortmund','Essen','Bremen','Dresden','Hanover','Nuremberg','Duisburg','Bochum','Wuppertal','Bielefeld','Bonn','Münster'],
  fr: ['Paris','Lyon','Marseille','Toulouse','Nice','Nantes','Strasbourg','Montpellier','Bordeaux','Lille','Rennes','Reims','Saint-Étienne','Toulon','Grenoble','Dijon','Angers','Nîmes','Villeurbanne','Le Mans'],
  nl: ['Amsterdam','Rotterdam','The Hague','Utrecht','Eindhoven','Tilburg','Groningen','Almere','Breda','Nijmegen','Enschede','Haarlem','Arnhem','Zaanstad','Amersfoort','Apeldoorn','Den Bosch','Maastricht','Leiden','Dordrecht'],
  nz: ['Auckland','Wellington','Christchurch','Hamilton','Tauranga','Napier','Dunedin','Palmerston North','Nelson','Rotorua','New Plymouth','Whangarei','Invercargill'],
  za: ['Johannesburg','Cape Town','Durban','Pretoria','Port Elizabeth','Bloemfontein','East London','Nelspruit','Kimberley','Polokwane','Rustenburg','George'],
  in: ['Mumbai','Delhi','Bangalore','Hyderabad','Ahmedabad','Chennai','Kolkata','Pune','Jaipur','Lucknow','Surat','Kanpur','Nagpur','Indore','Thane','Bhopal','Visakhapatnam','Patna','Vadodara','Ghaziabad','Ludhiana','Agra','Nashik','Faridabad','Meerut'],
  sg: ['Singapore'],
  at: ['Vienna','Graz','Linz','Salzburg','Innsbruck','Klagenfurt','Villach','Wels','Sankt Pölten','Dornbirn'],
  be: ['Brussels','Antwerp','Ghent','Charleroi','Liège','Bruges','Namur','Leuven','Mons','Aalst'],
  ch: ['Zurich','Geneva','Basel','Bern','Lausanne','Winterthur','Lucerne','St. Gallen','Lugano','Biel'],
}

// ── File drop zone ────────────────────────────────────────────────────────────
function FileDropZone({ file, onChange }) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)

  const accept = (f) => {
    if (!f) return
    const name = f.name.toLowerCase()
    if (!name.endsWith('.pdf') && !name.endsWith('.docx')) {
      return
    }
    onChange(f)
  }

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    accept(e.dataTransfer.files[0])
  }, [])

  const onDragOver = (e) => { e.preventDefault(); setDragging(true) }
  const onDragLeave = () => setDragging(false)

  return (
    <div>
      <div
        onClick={() => inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className="relative flex flex-col items-center justify-center gap-3 rounded border-2 border-dashed cursor-pointer transition-all"
        style={{
          minHeight: '140px',
          borderColor: dragging ? '#1a3828' : '#c7b99a',
          background: dragging ? 'rgba(26,56,40,0.06)' : '#fffdf7',
          padding: '24px',
        }}
      >
        {file ? (
          <div className="flex items-center gap-2 text-sm font-sans" style={{ color: '#1a3828' }}>
            <FileText size={20} />
            <span className="font-medium">{file.name}</span>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onChange(null) }}
              className="ml-1 opacity-60 hover:opacity-100"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <>
            <Upload size={28} style={{ color: '#a09070', opacity: 0.7 }} />
            <div className="text-center">
              <p className="text-sm font-sans font-medium" style={{ color: '#5a4a2a' }}>
                Drop your CV here or <span style={{ color: '#1a3828', textDecoration: 'underline' }}>click to browse</span>
              </p>
              <p className="text-xs font-sans mt-1" style={{ color: '#a09070' }}>.pdf or .docx files only</p>
            </div>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => accept(e.target.files[0])}
        />
      </div>
    </div>
  )
}

// ── Town tag input ────────────────────────────────────────────────────────────
function TownInput({ towns, onChange }) {
  const [city, setCity] = useState('')
  const [country, setCountry] = useState('gb')
  const [open, setOpen] = useState(false)
  const [highlighted, setHighlighted] = useState(0)
  const wrapperRef = useRef(null)

  const suggestions = city.trim().length > 0
    ? (CITIES[country] ?? []).filter(c => c.toLowerCase().startsWith(city.toLowerCase())).slice(0, 8)
    : []

  useEffect(() => { setHighlighted(0) }, [suggestions.length, city])

  // Close dropdown on outside click
  useEffect(() => {
    function handler(e) { if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function addTown(name) {
    const c = (name ?? city).trim()
    if (!c || towns.length >= 5) return
    if (towns.find(t => t.city === c && t.country === country)) return
    onChange([...towns, { city: c, country }])
    setCity('')
    setOpen(false)
  }

  function onKey(e) {
    if (!open || suggestions.length === 0) {
      if (e.key === 'Enter') { e.preventDefault(); addTown() }
      return
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlighted(h => Math.min(h + 1, suggestions.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlighted(h => Math.max(h - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); addTown(suggestions[highlighted]) }
    else if (e.key === 'Escape') setOpen(false)
  }

  return (
    <div className="space-y-2">
      {/* Added tags */}
      {towns.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {towns.map((t, i) => (
            <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium font-sans"
              style={{ background: '#1a3828', color: '#e8e4d9' }}>
              <MapPin size={10} />
              {FLAG[t.country]} {t.city}
              <button type="button" onClick={() => onChange(towns.filter((_, idx) => idx !== i))}
                className="ml-0.5 opacity-60 hover:opacity-100">
                <X size={10} />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Input row */}
      {towns.length < 5 && (
        <div className="flex gap-2 items-center" ref={wrapperRef}>
          <select
            value={country}
            onChange={e => { setCountry(e.target.value); setCity(''); setOpen(false) }}
            className="text-sm font-sans rounded border border-stone-300 bg-amber-50 px-2 py-2 shrink-0 outline-none focus:border-stone-500"
            style={{ color: '#2c1a00', width: '160px' }}
          >
            {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.label}</option>)}
          </select>

          <div className="relative flex-1 min-w-0">
            <input
              value={city}
              onChange={e => { setCity(e.target.value); setOpen(true) }}
              onFocus={() => { if (city.trim()) setOpen(true) }}
              onKeyDown={onKey}
              placeholder="Type a city name…"
              className="w-full text-sm font-sans rounded border border-stone-300 bg-amber-50 px-3 py-2 outline-none focus:border-stone-500"
              style={{ color: '#2c1a00' }}
              autoComplete="off"
            />
            {open && suggestions.length > 0 && (
              <ul className="absolute z-50 left-0 right-0 top-full mt-1 rounded border border-stone-200 bg-white shadow-lg overflow-hidden"
                style={{ maxHeight: '220px', overflowY: 'auto' }}>
                {suggestions.map((s, i) => (
                  <li key={s}
                    onMouseDown={() => addTown(s)}
                    onMouseEnter={() => setHighlighted(i)}
                    className="px-3 py-2 text-sm font-sans cursor-pointer"
                    style={{
                      background: i === highlighted ? '#1a3828' : 'white',
                      color: i === highlighted ? '#e8e4d9' : '#2c1a00',
                    }}>
                    {FLAG[country]} {s}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={() => addTown()}
            disabled={!city.trim()}
            className="shrink-0 px-4 py-2 rounded text-sm font-medium font-sans transition-all disabled:opacity-40"
            style={{ background: '#1a3828', color: '#e8e4d9', boxShadow: '0 2px 0 #0d1a10' }}
          >
            Add
          </button>
        </div>
      )}
      <p className="text-[11px] text-stone-400 font-sans">Max 5 locations. Start typing to see suggestions.</p>
    </div>
  )
}

// ── Match score bar ───────────────────────────────────────────────────────────
function ScoreBar({ score }) {
  const color = score >= 60 ? '#16a34a' : score >= 35 ? '#d97706' : '#dc2626'
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full bg-stone-200 overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${score}%`, background: color }} />
      </div>
      <span className="text-xs font-bold font-sans shrink-0" style={{ color }}>{score}% match</span>
    </div>
  )
}

// ── Job card ──────────────────────────────────────────────────────────────────
function JobCard({ job, index }) {
  return (
    <div
      className="paper-card-clean relative"
      style={{ transform: `rotate(${(index % 2 === 0 ? -0.3 : 0.3)}deg)` }}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-chalk text-lg font-bold leading-tight" style={{ color: '#3a2c10' }}>
            {job.title}
          </h3>
          <div className="flex items-center gap-3 mt-1 text-xs text-stone-500 font-sans">
            <span className="flex items-center gap-1"><Building2 size={11} />{job.company}</span>
            <span className="flex items-center gap-1"><MapPin size={11} />{job.location}</span>
            {job.salary && <span className="flex items-center gap-1 text-green-700 font-medium">💷 {job.salary}</span>}
          </div>
        </div>
        <a
          href={job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded transition-all hover:opacity-90 font-sans"
          style={{ background: '#1a3828', color: '#e8e4d9', boxShadow: '0 2px 0 #0d1a10' }}
        >
          Apply <ExternalLink size={11} />
        </a>
      </div>

      <ScoreBar score={job.match_score} />

      <p className="mt-3 text-xs text-stone-600 leading-relaxed font-sans line-clamp-3">
        {job.description}
      </p>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function JobMatchPage() {
  const { data: user, isLoading } = useCurrentUser()
  const logout = useLogout()
  const matchMutation = useMatchJobs()

  const [cvFile, setCvFile] = useState(null)
  const [towns, setTowns] = useState([])
  const [results, setResults] = useState(null)

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="font-chalk text-2xl chalk-text animate-pulse">Loading the board…</span>
      </div>
    )
  }

  async function handleSearch() {
    if (!cvFile)       { toast.error('Upload your CV first (.pdf or .docx).'); return }
    if (!towns.length) { toast.error('Add at least one city.'); return }

    try {
      const data = await matchMutation.mutateAsync({ file: cvFile, towns })
      setResults(data)
      if (data.jobs.length === 0) {
        toast('No jobs found — try different cities or check your Adzuna keys.', { icon: '🔍' })
      } else {
        toast.success(`Found ${data.jobs.length} matching jobs!`)
      }
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Search failed. Please try again.'
      toast.error(msg)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppNav user={user} onLogout={logout} />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-10">

        {/* Title */}
        <div className="text-center mb-10">
          <h1 className="font-chalk text-4xl chalk-text">Find Matching Jobs 🔍</h1>
          <p className="text-chalk-dim mt-2 font-sans text-sm">
            Upload your CV, pick your cities — we extract your skills and find matching jobs. Free, no credits used.
          </p>
        </div>

        {/* Input card */}
        <div className="paper-card-clean mb-8" style={{ transform: 'rotate(-0.2deg)' }}>
          <div className="space-y-5">

            {/* CV file upload */}
            <div>
              <label className="paper-label">Your CV (PDF or Word document)</label>
              <FileDropZone file={cvFile} onChange={setCvFile} />
              <p className="text-[11px] mt-1 font-sans" style={{ color: '#8a9070' }}>
                🔒 Your CV is processed in memory only and never stored. Anthropic does not train on API data.
              </p>
            </div>

            {/* Towns */}
            <div>
              <label className="paper-label">Cities to search (up to 5)</label>
              <TownInput towns={towns} onChange={setTowns} />
              <p className="text-[11px] text-stone-400 mt-1 font-sans">
                Supports UK, US, Germany, France, Australia, and more.
              </p>
            </div>

            {/* Button */}
            <button
              onClick={handleSearch}
              disabled={matchMutation.isPending}
              className="btn-chalk w-full py-3 text-base flex items-center justify-center gap-2"
            >
              <Search size={18} />
              {matchMutation.isPending ? 'Searching…' : 'Find Matching Jobs'}
            </button>
          </div>
        </div>

        {/* Results */}
        {results && (
          <div>
            {/* Summary */}
            <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="font-chalk text-2xl chalk-text">
                  {results.jobs.length > 0 ? `${results.jobs.length} jobs found` : 'No jobs found'}
                </h2>
                <p className="text-sm text-chalk-dim font-sans mt-0.5">
                  Searched for <strong>{results.extracted_title}</strong> in {towns.map(t => `${FLAG[t.country]} ${t.city}`).join(', ')}
                </p>
              </div>
              {results.extracted_skills.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {results.extracted_skills.slice(0, 8).map(s => (
                    <span key={s} className="text-[11px] px-2 py-0.5 rounded-full font-sans"
                      style={{ background: 'rgba(245,217,78,0.15)', border: '1px solid rgba(245,217,78,0.4)', color: '#8a6a00' }}>
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {results.jobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {results.jobs.map((job, i) => (
                  <JobCard key={job.url} job={job} index={i} />
                ))}
              </div>
            ) : (
              <div className="paper-card-clean text-center py-12">
                <Briefcase size={40} className="mx-auto mb-3 text-stone-300" />
                <p className="font-chalk text-xl text-stone-500">No matching jobs found</p>
                <p className="text-sm text-stone-400 mt-2 font-sans">Try different cities or broaden your CV text.</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
