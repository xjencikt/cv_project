import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, ArrowRight, MapPin, Sun, Moon } from 'lucide-react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { useIsAuthenticated } from '../hooks/useAuth'
import { useTheme } from '../context/ThemeContext'

// ── Count-up hook ─────────────────────────────────────────────────────────────
function useCountUp(target, duration = 1200, startOnMount = true) {
  const [value, setValue] = useState(0)
  const started = useRef(false)

  function start() {
    if (started.current) return
    started.current = true
    const startTime = performance.now()
    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1)
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(eased * target))
      if (progress < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  useEffect(() => { if (startOnMount) start() }, [])

  return { value, start }
}

// ── Chalk board decorations (ambient background writings) ─────────────────────
function ChalkDecor({ theme }) {
  const ink  = theme === 'light' ? '#1a1a1a' : '#f5f3ed'
  const inky = theme === 'light' ? '#7a5f00' : '#f5d94e'
  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1440 3800"
      preserveAspectRatio="xMidYMin slice"
      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}
    >
      <defs>
        <style>{`
          .ck  { font-family: 'Caveat', cursive; fill: ${ink}; }
          .cky { font-family: 'Caveat', cursive; fill: ${inky}; }
          .cl  { stroke: ${ink}; stroke-linecap: round; fill: none; }
          .cly { stroke: ${inky}; stroke-linecap: round; fill: none; }
        `}</style>

      </defs>

      {/* ── TOP-LEFT: job hunt checklist ── */}
      <g opacity="0.18" transform="translate(52,255) rotate(-3)">
        <text className="ck" fontSize="13" x="0" y="0" letterSpacing="1">JOB HUNT CHECKLIST</text>
        <line className="cl" x1="0" y1="5" x2="210" y2="5" strokeWidth="1" opacity="0.6"/>
        <text className="ck" fontSize="20" x="0" y="30">✓  tailor your resume</text>
        <text className="ck" fontSize="20" x="0" y="57">✓  match job keywords</text>
        <text className="ck" fontSize="20" x="0" y="84">✓  ATS score &gt; 80</text>
        <text className="ck" fontSize="20" x="0" y="111">□  land the interview</text>
      </g>

      {/* ── TOP-RIGHT: tech keywords circled ── */}
      <g opacity="0.16" transform="translate(1115,165)">
        <text className="ck" fontSize="27" textAnchor="middle" x="112" y="0" transform="rotate(1,112,0)">JavaScript</text>
        <text className="ck" fontSize="20" textAnchor="middle" x="112" y="34" transform="rotate(-1,112,34)">React · Node.js</text>
        <text className="ck" fontSize="17" textAnchor="middle" x="112" y="62" transform="rotate(2,112,62)">Python  ·  SQL</text>
        <ellipse cx="112" cy="28" rx="135" ry="50" className="cl" strokeWidth="1.5" strokeDasharray="8 5" opacity="0.5"/>
      </g>

      {/* ── Faint chalk ruling line across hero ── */}
      <path d="M 55 498 Q 360 487 720 499 Q 1080 511 1385 498"
        className="cl" strokeWidth="1.3" opacity="0.055"/>

      {/* ── Small corner hash marks – top left ── */}
      <g className="cl" strokeWidth="1.2" opacity="0.07">
        <line x1="18"  y1="118" x2="34"  y2="102"/>
        <line x1="30"  y1="118" x2="46"  y2="102"/>
        <line x1="42"  y1="118" x2="58"  y2="102"/>
      </g>

      {/* ── Small corner hash marks – top right ── */}
      <g className="cl" strokeWidth="1.2" opacity="0.07">
        <line x1="1382" y1="118" x2="1398" y2="102"/>
        <line x1="1394" y1="118" x2="1410" y2="102"/>
        <line x1="1406" y1="118" x2="1422" y2="102"/>
      </g>

      {/* ── MID-LEFT: dream job in yellow ── */}
      <g opacity="0.18" transform="translate(46,970) rotate(-2)">
        <text className="cky" fontSize="36" x="0" y="0">dream job</text>
        <path d="M 0 9 Q 38 17 76 9 Q 114 1 152 9 Q 190 17 228 9"
          className="cly" strokeWidth="2.2" opacity="0.75"/>
        <text className="ck" fontSize="17" x="6" y="38">→  you're closer than you think</text>
      </g>

      {/* ── MID-RIGHT: stand out block ── */}
      <g opacity="0.55" transform="translate(1188,920) rotate(3)">
        <text className="ck" fontSize="20" x="0" y="0">stand out</text>
        <text className="ck" fontSize="17" x="2" y="27">from the crowd</text>
        <text className="cky" fontSize="22" x="8" y="58">★  ★  ★  ★  ★</text>
      </g>

      {/* ── Formula row ── */}
      <g opacity="0.14" transform="translate(555,1110) rotate(-0.5)">
        <text className="ck" fontSize="19" x="0" y="0">good resume  +  right keywords  =  more interviews</text>
      </g>

      {/* ── Faint ruling line dividing features section ── */}
      <path d="M 75 1448 Q 400 1436 720 1450 Q 1040 1464 1365 1448"
        className="cl" strokeWidth="1" opacity="0.05"/>

      {/* ── Features left: experience note ── */}
      <g opacity="0.16" transform="translate(44,1545) rotate(-1.5)">
        <text className="ck" fontSize="13" x="0" y="0" letterSpacing="0.8">EXPERIENCE</text>
        <line className="cl" x1="0" y1="5" x2="128" y2="5" strokeWidth="1" opacity="0.5"/>
        <text className="ck" fontSize="18" x="0" y="27">5+ yrs experience</text>
        <text className="ck" fontSize="16" x="0" y="50" opacity="0.8">team lead  ·  remote-friendly</text>
        <text className="ck" fontSize="16" x="0" y="72" opacity="0.8">agile  ·  full-stack  ·  ci/cd</text>
      </g>

      {/* ── Features right: soft skills ── */}
      <g opacity="0.15" transform="translate(1192,1660) rotate(2)">
        <text className="ck" fontSize="15" x="0" y="0" letterSpacing="0.8">SOFT SKILLS</text>
        <line className="cl" x1="0" y1="5" x2="108" y2="5" strokeWidth="1" opacity="0.5"/>
        <text className="ck" fontSize="17" x="0" y="27">communication</text>
        <text className="ck" fontSize="17" x="0" y="50">problem-solving</text>
        <text className="ck" fontSize="17" x="0" y="73">adaptability</text>
        <text className="ck" fontSize="17" x="0" y="96">leadership ✓</text>
      </g>

      {/* ── How-it-works area: step sketch ── */}
      <g opacity="0.16" transform="translate(42,2015) rotate(-2)">
        <text className="ck" fontSize="16" x="0" y="0" letterSpacing="0.5">PROCESS</text>
        <line className="cl" x1="0" y1="5" x2="80" y2="5" strokeWidth="1" opacity="0.5"/>
        <text className="ck" fontSize="22" x="0" y="30">①  upload resume</text>
        <text className="ck" fontSize="22" x="0" y="57">②  paste job listing</text>
        <text className="ck" fontSize="22" x="0" y="84">③  get your grade</text>
        {/* arrow down */}
        <path d="M 20 96 L 20 118 L 14 111 M 20 118 L 26 111"
          className="cl" strokeWidth="1.5" strokeLinejoin="round" opacity="0.7"/>
        <text className="cky" fontSize="20" x="6" y="138">profit 🎯</text>
      </g>

      {/* ── Diagonal accent lines flanking how-it-works ── */}
      <g className="cl" strokeWidth="1.5" opacity="0.045">
        <line x1="0"    y1="2290" x2="130" y2="2160"/>
        <line x1="1440" y1="2290" x2="1310" y2="2160"/>
      </g>

      {/* ── Pricing left: free note ── */}
      <g opacity="0.16" transform="translate(48,2610) rotate(-1)">
        <text className="ck" fontSize="18" x="0" y="0">free to start</text>
        {/* arrow right */}
        <path d="M 130 -8 L 158 -8 L 150 -15 M 158 -8 L 150 -1"
          className="cl" strokeWidth="1.5" strokeLinejoin="round" opacity="0.7"/>
        <text className="ck" fontSize="15" x="0" y="22" opacity="0.75">no credit card required</text>
      </g>

      {/* ── Pricing right: best value note ── */}
      <g opacity="0.15" transform="translate(1218,2700) rotate(2.5)">
        <text className="cky" fontSize="20" x="0" y="0">best value ↙</text>
        <path d="M -4 8 Q 50 16 104 8"
          className="cly" strokeWidth="1.5" opacity="0.65"/>
      </g>

      {/* ── Faint ruling line above footer ── */}
      <path d="M 55 3340 Q 360 3328 720 3342 Q 1080 3356 1385 3340"
        className="cl" strokeWidth="1" opacity="0.05"/>

      {/* ── Bottom-right: hired! ── */}
      <g opacity="0.18" transform="translate(1258,3510) rotate(-5)">
        <text className="cky" fontSize="30" x="0" y="0">hired!  ✓</text>
      </g>

      {/* ── Bottom-left: erased ghost text ── */}
      <g opacity="0.04" transform="translate(55,3460) rotate(-1)">
        <text className="ck" fontSize="22" x="0" y="0">never stop learning</text>
      </g>


    </svg>
  )
}

// ── Pushpin SVG ───────────────────────────────────────────────────────────────
function Pin({ color = 'red' }) {
  const bg = {
    red:    'radial-gradient(circle at 35% 32%, #ff9090, #cc1111 55%, #8b0000)',
    yellow: 'radial-gradient(circle at 35% 32%, #ffe070, #c8890a 55%, #7a5200)',
    blue:   'radial-gradient(circle at 35% 32%, #8ecfe8, #2a6e9a 55%, #14435e)',
    green:  'radial-gradient(circle at 35% 32%, #7aeec0, #1a8c5c 55%, #0a5235)',
  }
  return (
    <div
      className="absolute -top-4 left-1/2 -translate-x-1/2 z-10 w-7 h-7 rounded-full flex items-center justify-center"
      style={{
        background: bg[color],
        boxShadow: '0 5px 12px rgba(0,0,0,0.65), 0 2px 4px rgba(0,0,0,0.45), inset 0 1px 3px rgba(255,255,255,0.30), inset 0 -2px 4px rgba(0,0,0,0.25)',
      }}
    >
      <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'radial-gradient(circle at 35% 32%, rgba(255,255,255,0.72), rgba(255,255,255,0.05))' }} />
    </div>
  )
}

// ── Shared popup wrapper ───────────────────────────────────────────────────────
function PreviewPopup({ label, children }) {
  return (
    <div style={{
      position: 'absolute', top: '100%', zIndex: 50,
      left: '50%', transform: 'translateX(-50%)',
      width: 'min(340px, 92vw)', marginTop: '12px',
    }}>
      <motion.div
        initial={{ opacity: 0, y: -6, scale: 0.97 }}
        animate={{ opacity: 1, y: 0,  scale: 1 }}
        exit={{    opacity: 0, y: -6, scale: 0.97 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        style={{ filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.18))' }}
      >
        <div className="mx-auto w-3 h-3 rotate-45 -mb-1.5 rounded-sm"
          style={{ background: '#fff', marginLeft: 'calc(50% - 6px)', border: '1px solid #e8ddd0' }} />
        <div className="rounded-xl px-4 py-4" style={{ background: '#fff', border: '1px solid #e8ddd0' }}>
          <p className="font-chalk text-xs font-bold mb-3 uppercase tracking-wider" style={{ color: '#1a3828' }}>{label}</p>
          {children}
        </div>
      </motion.div>
    </div>
  )
}

// ── Popup contents per card ────────────────────────────────────────────────────
function RewritePreview() {
  return (
    <PreviewPopup label="✏️ Example rewrite">
      <div className="mb-2">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-stone-400 block mb-1">Before</span>
        <p className="text-xs text-stone-500 leading-relaxed bg-red-50 border border-red-200 rounded px-3 py-2 line-through decoration-red-300">
          Responsible for managing team members and working on various software projects.
        </p>
      </div>
      <div>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-green-600 block mb-1">After</span>
        <p className="text-xs text-stone-700 leading-relaxed bg-green-50 border border-green-200 rounded px-3 py-2 font-medium">
          Led 6-person engineering team, shipping 3 product features that cut customer onboarding time by 40%.
        </p>
      </div>
    </PreviewPopup>
  )
}

function ATSPreview() {
  return (
    <PreviewPopup label="🎯 Example ATS score">
      <div className="flex items-center gap-3 mb-3">
        <div className="flex flex-col items-center">
          <span className="text-[10px] text-stone-400 uppercase tracking-wide mb-1">Before</span>
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold border-2 border-red-300 bg-red-50 text-red-600">42</div>
        </div>
        <span className="text-stone-400 text-lg">→</span>
        <div className="flex flex-col items-center">
          <span className="text-[10px] text-green-600 uppercase tracking-wide mb-1">After</span>
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold border-2 border-green-400 bg-green-50 text-green-700">87</div>
        </div>
        <p className="text-xs text-stone-500 leading-relaxed ml-1">Score jumps after keywords are added to match the job posting.</p>
      </div>
      <div>
        <span className="text-[10px] font-semibold uppercase tracking-wide text-stone-400 block mb-1.5">Missing keywords added</span>
        <div className="flex flex-wrap gap-1">
          {['React', 'TypeScript', 'CI/CD', 'Agile', 'REST API'].map(k => (
            <span key={k} className="text-[10px] px-2 py-0.5 rounded-full bg-green-100 border border-green-300 text-green-700 font-medium">+{k}</span>
          ))}
        </div>
      </div>
    </PreviewPopup>
  )
}

function CoverLetterPreview() {
  return (
    <PreviewPopup label="✉️ Example cover letter">
      <p className="text-xs text-stone-500 italic mb-2">Generated in seconds, tailored to the job:</p>
      <div className="bg-white border border-stone-200 rounded px-3 py-2.5 text-xs text-stone-700 leading-relaxed space-y-1.5">
        <p>Dear Hiring Manager,</p>
        <p>I'm excited to apply for the <span className="font-semibold text-amber-800">Senior Frontend Engineer</span> role at Acme Corp. With 5 years building React applications and a track record of <span className="font-semibold text-amber-800">reducing load times by 60%</span>, I'm confident I can contribute from day one.</p>
        <p className="text-stone-400 italic">…continues for 3 paragraphs</p>
      </div>
    </PreviewPopup>
  )
}

function JobSearchPreview() {
  return (
    <PreviewPopup label="🔍 Example job matches">
      <div className="space-y-2">
        {[
          { title: 'AI Python Developer', company: 'FinTech Ltd', location: 'London', score: 89, salary: '£65k–£80k' },
          { title: 'ML Engineer', company: 'DataCo', location: 'London', score: 75, salary: '£60k–£75k' },
          { title: 'Backend Python Dev', company: 'Startup Hub', location: 'Manchester', score: 58, salary: '£50k–£65k' },
        ].map(({ title, company, location, score, salary }) => {
          const color = score >= 75 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626'
          return (
            <div key={title} className="flex items-center gap-2 p-2 rounded border border-stone-100 bg-stone-50">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-stone-800 truncate">{title}</p>
                <p className="text-[10px] text-stone-400">{company} · {location} · {salary}</p>
              </div>
              <div className="shrink-0 flex flex-col items-center gap-0.5">
                <span className="text-xs font-bold" style={{ color }}>{score}%</span>
                <div className="w-10 h-1 rounded-full bg-stone-200 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${score}%`, background: color }} />
                </div>
              </div>
            </div>
          )
        })}
      </div>
      <p className="text-[10px] text-stone-400 mt-2.5 font-sans italic">Ranked by how well each job matches your CV skills.</p>
    </PreviewPopup>
  )
}

function LinkedInPreview() {
  return (
    <PreviewPopup label="🔗 How LinkedIn import works">
      <ol className="space-y-2.5">
        {[
          { n: '1', text: 'Go to your LinkedIn profile' },
          { n: '2', text: 'Click More → Save to PDF' },
          { n: '3', text: 'Upload the PDF to TackBoard' },
        ].map(({ n, text }) => (
          <li key={n} className="flex items-center gap-2.5 text-xs text-stone-700">
            <span className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white" style={{ background: '#0077b5' }}>{n}</span>
            {text}
          </li>
        ))}
      </ol>
      <div className="mt-3 pt-3 border-t border-amber-200 flex items-center gap-1.5">
        <span className="text-green-600 text-xs font-bold">Free</span>
        <span className="text-stone-400 text-xs">·</span>
        <span className="text-xs text-stone-500">No credit used · Instant form fill</span>
      </div>
    </PreviewPopup>
  )
}

// ── Feature card (paper pinned to board) ──────────────────────────────────────
function FeatureCard({ icon, title, description, pinColor, Preview, rotation }) {
  const [open, setOpen] = useState(false)
  return (
    <div
      className="relative pt-4"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onClick={() => setOpen(o => !o)}
    >
      <Pin color={pinColor} />
      <div className="paper-card-clean shadow-paper-lg cursor-pointer" style={{ transform: `rotate(${rotation}deg)` }}>
        <div className="text-3xl mb-3">{icon}</div>
        <h3 className="font-chalk text-xl font-semibold text-amber-900 mb-2">{title}</h3>
        <p className="text-sm leading-relaxed text-stone-600">{description}</p>
        {Preview && <p className="text-[10px] text-stone-400 mt-3 font-sans italic">tap to see example ↓</p>}
      </div>
      <AnimatePresence>
        {open && Preview && <Preview />}
      </AnimatePresence>
    </div>
  )
}

// ── Pricing card (metallic board style) ──────────────────────────────────────
const PLAN_ACCENT = { blue: '#2563eb', yellow: '#e63946', green: '#16a34a' }

function PricingCard({ title, price, period, description, features, cta, ctaLink, pinColor, highlighted }) {
  const accent = PLAN_ACCENT[pinColor] || '#1a3828'
  return (
    <div className="relative pt-5 h-full">
      <MagneticPin color={accent} />

      <div className="flex flex-col h-full overflow-hidden"
        style={{
          background: 'linear-gradient(160deg, #ffffff 70%, #f4f6f8 100%)',
          border: '1px solid #cdd2d8',
          borderRadius: '4px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.10), 0 1px 3px rgba(0,0,0,0.07), inset 0 1px 0 rgba(255,255,255,0.9)',
        }}
      >
        {/* Accent top bar — doubles as "Most Popular" label when highlighted */}
        <div className="flex items-center justify-center"
          style={{ background: accent, height: highlighted ? '28px' : '4px' }}>
          {highlighted && (
            <span className="text-xs font-bold font-sans tracking-wide" style={{ color: '#fff' }}>
              ★ Most Popular
            </span>
          )}
        </div>

        <div className="flex flex-col flex-1 p-6">
        <div className="mb-4">
          <h3 className="font-sans text-xl font-bold" style={{ color: LIGHT_TEXT }}>{title}</h3>
          <p className="text-xs font-sans mt-0.5" style={{ color: LIGHT_DIM }}>{description}</p>
        </div>

        <div className="flex items-baseline gap-1 mb-4">
          <span className="font-sans text-4xl font-extrabold" style={{ color: LIGHT_TEXT }}>{price}</span>
          {period && <span className="text-sm font-sans" style={{ color: LIGHT_DIM }}>{period}</span>}
        </div>

        {/* flex-1 pushes button to bottom */}
        <ul className="flex flex-col gap-2 flex-1 mb-5">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm font-sans" style={{ color: LIGHT_DIM }}>
              <CheckCircle size={14} className="shrink-0 mt-0.5" style={{ color: '#16a34a' }} />
              {f}
            </li>
          ))}
        </ul>

        <Link
          to={ctaLink}
          className="py-2.5 text-center font-sans font-semibold text-sm rounded transition-all hover:opacity-90"
          style={{ background: accent, color: '#fff', boxShadow: `0 3px 0 ${accent}88` }}
        >
          {cta}
        </Link>
        </div>
      </div>
    </div>
  )
}

// ── Whiteboard feature card ───────────────────────────────────────────────────
function WhiteboardCard({ icon, title, accentColor, description, Preview, pinColor }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative pt-5"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onClick={() => setOpen(o => !o)}
    >
      <MagneticPin color={pinColor || accentColor} />
      <div
        className="flex flex-col gap-3 p-6 cursor-pointer"
        style={{
          background: 'linear-gradient(160deg, #ffffff 70%, #f4f6f8 100%)',
          border: '1px solid #cdd2d8',
          borderRadius: '4px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.10), 0 1px 3px rgba(0,0,0,0.07), inset 0 1px 0 rgba(255,255,255,0.9)',
        }}
      >
        {/* Accent top bar — like a marker stripe */}
        <div className="absolute top-0 left-0 right-0 h-1 rounded-t"
          style={{ background: accentColor, opacity: 0.85 }} />

        {/* Icon badge */}
        <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl mt-1"
          style={{ background: accentColor + '15', border: `1px solid ${accentColor}30` }}>
          {icon}
        </div>

        {/* Title — marker-pen feel via slightly heavier weight */}
        <h3 className="font-sans text-base font-bold tracking-tight" style={{ color: LIGHT_TEXT }}>{title}</h3>
        <p className="text-sm font-sans leading-relaxed" style={{ color: LIGHT_DIM }}>{description}</p>
      </div>
      <AnimatePresence>
        {open && Preview && <Preview />}
      </AnimatePresence>
    </div>
  )
}

// ── Logo ──────────────────────────────────────────────────────────────────────
function Logo({ size = 'md' }) {
  const sz = size === 'sm' ? 'text-lg' : 'text-2xl'
  return (
    <div className="flex items-center gap-2">
      <MapPin size={size === 'sm' ? 18 : 24} className="text-pin-red drop-shadow" style={{ color: '#e63946' }} />
      <span className={`font-chalk font-bold chalk-text ${sz}`}>TackBoard</span>
    </div>
  )
}

// ── Whiteboard constants ──────────────────────────────────────────────────────
const LIGHT_BG    = '#eef0f3'   // metallic whiteboard surface
const LIGHT_TEXT  = '#111827'   // near-black marker ink
const LIGHT_DIM   = '#4b5563'   // faded marker text
const LIGHT_BORDER = '#d1d5db'  // subtle metal edge

// ── Magnetic pin ──────────────────────────────────────────────────────────────
function MagneticPin({ color = '#e63946' }) {
  return (
    <div
      className="absolute z-10 w-8 h-8 rounded-full"
      style={{
        top: '-16px',
        left: '50%',
        marginLeft: '-16px',
        background: `radial-gradient(circle at 38% 35%, ${color}dd, ${color} 55%, ${color}99)`,
        boxShadow: `0 4px 10px rgba(0,0,0,0.4), 0 1px 3px rgba(0,0,0,0.25),
                    inset 0 1px 4px rgba(255,255,255,0.5),
                    inset 0 -2px 4px rgba(0,0,0,0.2)`,
      }}
    >
      <div className="absolute rounded-full"
        style={{ width: '9px', height: '5px', top: '7px', left: '8px',
          background: 'rgba(255,255,255,0.7)', filter: 'blur(1px)', transform: 'rotate(-20deg)' }} />
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function Home() {
  const isAuthenticated = useIsAuthenticated()
  const { theme, toggle } = useTheme()

  return (
    <div className="min-h-screen" style={{ position: 'relative' }}>
      <ChalkDecor theme={theme} />

      {/* ── Board frame / Nav ── */}
      <header className="sticky top-0 z-50 board-frame">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Logo />
          <nav className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggle}
              className="flex items-center justify-center w-8 h-8 rounded text-chalk-dim hover:text-chalk transition-colors"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            {isAuthenticated ? (
              <Link to="/app" className="btn-chalk text-sm px-5 py-2">
                My Board →
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-chalk-outline text-sm px-4 py-2">
                  Sign In
                </Link>
                <Link to="/login" className="btn-chalk text-sm px-5 py-2">
                  Enroll Free
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* ── Hero — chalk on board ── */}
      <section className="relative overflow-hidden py-28 px-6">

        {/* chalk glow */}
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] rounded-full"
            style={{ background: 'radial-gradient(ellipse, rgba(245,217,78,0.06) 0%, transparent 70%)' }} />
        </div>

        <div className="max-w-4xl mx-auto text-center">
          {/* board chalk badge */}
          <div className="inline-flex items-center gap-2 mb-8 px-4 py-1.5 rounded-full"
            style={{ background: 'rgba(245,217,78,0.1)', border: '1px dashed rgba(245,217,78,0.4)' }}>
            <span className="text-chalk-yellow text-sm font-chalk">🔗 Import LinkedIn · 📝 Optimise CV · 🔍 Find jobs</span>
          </div>

          <h1 className="font-chalk font-bold text-chalk leading-tight"
            style={{ fontSize: 'clamp(2.8rem, 7vw, 5rem)', textShadow: '2px 2px 0 rgba(0,0,0,0.3)' }}>
            Pin Your Dream Job{' '}
            <span className="chalk-text-yellow chalk-underline">to the Board</span>
          </h1>

          <p className="mt-6 text-lg text-chalk-dim leading-relaxed max-w-2xl mx-auto font-sans">
            Import LinkedIn, optimise your CV, search real jobs across{' '}
            <span className="text-chalk-yellow font-medium">14 countries</span>.{' '}
            Use one tool or all three —{' '}
            <span className="text-chalk-yellow font-medium">in any order, independently.</span>
          </p>

          {/* Mini feature pills */}
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {[
              { icon: '🔗', label: 'LinkedIn PDF import' },
              { icon: '📝', label: 'AI resume rewrite' },
              { icon: '🎯', label: 'ATS score' },
              { icon: '✉️', label: 'Cover letter' },
              { icon: '🔍', label: 'Job search' },
            ].map(({ icon, label }) => (
              <span key={label} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-sans"
                style={theme === 'light'
                  ? { background: 'rgba(26,26,26,0.07)', border: '1px solid rgba(26,26,26,0.18)', color: '#1a1a1a' }
                  : { background: 'rgba(232,228,217,0.1)', border: '1px solid rgba(232,228,217,0.2)', color: '#e8e4d9' }
                }>
                {icon} {label}
              </span>
            ))}
          </div>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to={isAuthenticated ? '/app' : '/login'}
              className="btn-chalk text-lg px-8 py-3.5 rounded"
            >
              Start Free (3 credits)
              <ArrowRight size={20} />
            </Link>
            <a href="#pricing" className="btn-chalk-outline text-base px-8 py-3.5">
              See Pricing
            </a>
          </div>

          <p className="mt-6 text-sm text-chalk-dim opacity-70">
            No credit card · 3 free credits · LinkedIn import & job search always free
          </p>
        </div>
      </section>

      {/* ── Wave transition dark → light ── */}
      <div style={{ lineHeight: 0, background: theme === 'light' ? '#f8f5ee' : '#1c2b1e' }}>
        <svg viewBox="0 0 1440 80" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"
          style={{ display: 'block', width: '100%', height: '80px' }}>
          <path d="M0,0 C360,80 1080,0 1440,60 L1440,80 L0,80 Z" fill={LIGHT_BG} />
        </svg>
      </div>

      {/* ── Features — whiteboard ── */}
      <section className="py-20 px-6" style={{
        background: `
          linear-gradient(180deg, #e8ecef 0%, #eef0f3 40%, #e8ecef 100%)
        `,
        backgroundImage: `
          linear-gradient(180deg, #e8ecef 0%, #eef0f3 40%, #e8ecef 100%),
          repeating-linear-gradient(0deg, transparent, transparent 39px, rgba(180,195,210,0.15) 40px)
        `,
        boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.08), inset 0 -2px 8px rgba(0,0,0,0.05)',
      }}>
        {/* Metallic board edge top */}
        <div style={{ position: 'relative' }}>
          <div className="absolute -top-20 left-0 right-0 h-3 pointer-events-none"
            style={{ background: 'linear-gradient(180deg, rgba(180,195,210,0.4) 0%, transparent 100%)' }} />
        </div>

        <div className="max-w-6xl mx-auto">
          <h2 className="text-center text-4xl mb-2 font-sans font-bold" style={{ color: LIGHT_TEXT }}>
            Everything on One Board
          </h2>
          <p className="text-center mb-16 font-sans text-base" style={{ color: LIGHT_DIM }}>
            Five tools. Use any one — or all of them.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mb-10">
            {[
              { icon: '🔗', title: 'LinkedIn Import', accentColor: '#0077b5', pinColor: '#0077b5', desc: 'Download your LinkedIn PDF and upload it — your entire CV form fills in seconds. Free, no credits used.', Preview: LinkedInPreview },
              { icon: '📝', title: 'CV Rewriting', accentColor: '#e63946', pinColor: '#e63946', desc: 'AI rewrites your bullet points using exact ATS keywords for the job you\'re targeting. Before-and-after scoring included.', Preview: RewritePreview },
              { icon: '🎯', title: 'ATS Score', accentColor: '#d97706', pinColor: '#d97706', desc: 'See exactly how well your CV scores for a specific role and which keywords are missing.', Preview: ATSPreview },
            ].map(({ icon, title, accentColor, pinColor, desc, Preview }) => (
              <WhiteboardCard key={title} icon={icon} title={title} accentColor={accentColor} pinColor={pinColor} description={desc} Preview={Preview} />
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 max-w-2xl mx-auto">
            {[
              { icon: '✉️', title: 'Cover Letter', accentColor: '#16a34a', pinColor: '#16a34a', desc: 'Generate a tailored cover letter for any job posting in seconds. Keywords woven in automatically.', Preview: CoverLetterPreview },
              { icon: '🔍', title: 'Job Search', accentColor: '#7c3aed', pinColor: '#7c3aed', desc: 'Paste your CV, pick cities across 14 countries — real job listings ranked by how well they match your skills.', Preview: JobSearchPreview },
            ].map(({ icon, title, accentColor, pinColor, desc, Preview }) => (
              <WhiteboardCard key={title} icon={icon} title={title} accentColor={accentColor} pinColor={pinColor} description={desc} Preview={Preview} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Use it your way ── */}
      <section className="py-20 px-6" style={{ background: 'linear-gradient(180deg, #eef0f3 0%, #e4e8ec 100%)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)' }}>
        <div className="max-w-4xl mx-auto">
          <h2 className="text-center font-chalk text-4xl mb-3" style={{ color: LIGHT_TEXT }}>
            Use It Your Way
          </h2>
          <p className="text-center mb-3 font-sans text-base" style={{ color: LIGHT_DIM }}>
            Each tool works independently — no order required.
          </p>
          <p className="text-center mb-14 font-sans text-sm px-4" style={{ color: '#a89080' }}>
            Just want to search jobs in Berlin? Go ahead. Only need a cover letter? Done.
            Want the full workflow? That works too.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 mb-6">
            {[
              { icon: '🔗', title: 'Import LinkedIn', desc: 'Upload your LinkedIn PDF and get a filled CV form instantly. Nothing else required.', color: '#0077b5' },
              { icon: '📝', title: 'Optimise a CV', desc: 'Paste your CV and a job description. Get an AI-rewritten CV, ATS score, and cover letter.', color: '#e63946' },
              { icon: '🔍', title: 'Search for jobs', desc: 'Paste any CV text, pick your cities — get ranked job listings from 14 countries. Free.', color: '#7c3aed' },
            ].map(({ icon, title, desc, color }) => (
              <div key={title} className="relative pt-5">
                <MagneticPin color={color} />
                <div className="flex flex-col gap-3 p-6"
                  style={{
                    background: 'linear-gradient(160deg, #ffffff 70%, #f4f6f8 100%)',
                    border: '1px solid #cdd2d8', borderRadius: '4px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.10), 0 1px 3px rgba(0,0,0,0.07), inset 0 1px 0 rgba(255,255,255,0.9)',
                  }}>
                  <div className="absolute top-0 left-0 right-0 h-1 rounded-t" style={{ background: color, opacity: 0.85 }} />
                  <div className="text-3xl mt-1">{icon}</div>
                  <h3 className="font-sans text-base font-bold tracking-tight" style={{ color: LIGHT_TEXT }}>{title}</h3>
                  <p className="text-sm font-sans leading-relaxed" style={{ color: LIGHT_DIM }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Or combine them note */}
          <div className="text-center mt-10 py-5 px-6 rounded-xl"
            style={theme === 'light'
              ? { background: '#e8f0ea', color: '#1a2e10', border: '1px solid #c0d8c8' }
              : { background: '#1a3828', color: '#e8e4d9' }
            }>
            <p className="font-chalk text-xl mb-1">Or combine all three for the full workflow</p>
            <p className="text-sm font-sans opacity-70">Import LinkedIn → optimise CV → search jobs → apply. It takes under 5 minutes.</p>
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-24 px-6" style={{ background: 'linear-gradient(180deg, #eef0f3 0%, #e8ecef 100%)', boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.06)' }}>
        <div className="max-w-5xl mx-auto">
          <h2 className="text-center font-sans font-bold text-4xl mb-3" style={{ color: LIGHT_TEXT }}>
            Pricing
          </h2>
          <p className="text-center mb-20 font-sans" style={{ color: LIGHT_DIM }}>
            Start free. Pay only when you need more.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-stretch">
            <PricingCard
              title="Free Audit"
              price="$0"
              description="Try it, no card needed"
              features={['3 CV optimisations', 'ATS score', 'Keyword analysis', 'Cover letter', 'LinkedIn import', 'Job search — unlimited']}
              cta="Enroll Free"
              ctaLink="/login"
              pinColor="blue"
            />
            <PricingCard
              title="Pay-as-you-go"
              price="$4"
              period="/ 10 credits"
              description="Top up whenever you need"
              features={['10 credits pack', 'ATS score', 'Keyword analysis', 'Cover letter', 'LinkedIn import', 'Job search — unlimited', 'Optimisation history']}
              cta="Buy Credits — $4"
              ctaLink="/login"
              pinColor="yellow"
              highlighted
            />
            <PricingCard
              title="Pro"
              price="$14"
              period="/ month"
              description="For serious job seekers"
              features={['Unlimited optimisations', 'Priority processing', 'ATS score', 'Keyword analysis', 'Cover letter', 'LinkedIn import', 'Job search — unlimited', 'Full history', 'Email support']}
              cta="Subscribe — $14/mo"
              ctaLink="/login"
              pinColor="green"
            />
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={theme === 'light'
        ? { background: '#f0ede5', borderTop: '1px solid rgba(0,0,0,0.1)' }
        : { background: '#1c2b1e', borderTop: '1px solid rgba(255,255,255,0.08)' }
      } className="py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <MapPin size={24} style={{ color: '#e63946' }} />
            <span className="font-chalk font-bold chalk-text text-2xl">TackBoard</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="https://www.linkedin.com/in/tomáš-jenčík-1b7021243" target="_blank" rel="noopener noreferrer"
              style={{ color: '#0a66c2', opacity: 0.85 }} className="hover:opacity-100 transition-opacity">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                <rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>
              </svg>
            </a>
            <a href="https://github.com/xjencikt" target="_blank" rel="noopener noreferrer"
              style={{ color: theme === 'light' ? '#1a1a1a' : '#e8e4d9', opacity: 0.7 }} className="hover:opacity-100 transition-opacity">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
              </svg>
            </a>
            <p className="text-sm text-chalk-dim opacity-60 font-sans">
              © {new Date().getFullYear()} TackBoard
            </p>
          </div>
          <div className="flex items-center gap-4 text-sm opacity-60">
            <Link to="/terms" className="hover:opacity-100 transition-opacity font-sans"
              style={{ color: theme === 'light' ? '#1a1a1a' : '#e8e4d9' }}>Terms</Link>
            <span style={{ color: theme === 'light' ? '#1a1a1a' : '#e8e4d9' }}>·</span>
            <Link to="/privacy" className="hover:opacity-100 transition-opacity font-sans"
              style={{ color: theme === 'light' ? '#1a1a1a' : '#e8e4d9' }}>Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
