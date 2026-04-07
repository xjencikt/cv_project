import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, ArrowRight, MapPin } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useIsAuthenticated } from '../hooks/useAuth'

// ── Chalk board decorations (ambient background writings) ─────────────────────
function ChalkDecor() {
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
          .ck  { font-family: 'Caveat', cursive; fill: #f5f3ed; }
          .cky { font-family: 'Caveat', cursive; fill: #f5d94e; }
          .cl  { stroke: #f5f3ed; stroke-linecap: round; fill: none; }
          .cly { stroke: #f5d94e; stroke-linecap: round; fill: none; }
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
        style={{ filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.5))' }}
      >
        <div className="mx-auto w-3 h-3 rotate-45 -mb-1.5 rounded-sm"
          style={{ background: '#fef3c7', marginLeft: 'calc(50% - 6px)' }} />
        <div className="rounded-sm px-4 py-4" style={{ background: '#fef3c7', border: '1px solid #d4c8a0' }}>
          <p className="font-chalk text-xs font-bold text-amber-800 mb-3 uppercase tracking-wider">{label}</p>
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

// ── Pricing card (paper on board) ─────────────────────────────────────────────
function PricingCard({ title, price, period, description, features, cta, ctaLink, pinColor, highlighted }) {
  return (
    <div className="relative pt-4">
      <Pin color={pinColor} />
      <div
        className="paper-card-clean shadow-paper-lg flex flex-col gap-5"
        style={{
          transform: highlighted ? 'scale(1.04) rotate(-0.5deg)' : `rotate(${(Math.random() * 1.5 - 0.75).toFixed(2)}deg)`,
          outline: highlighted ? '3px solid #f5d94e' : 'none',
          outlineOffset: '3px',
        }}
      >
        {highlighted && (
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <span className="font-chalk text-chalk-yellow text-sm font-bold px-3 py-1 rounded"
              style={{ textShadow: '0 0 8px rgba(245,217,78,0.4)' }}>
              ★ Most Popular ★
            </span>
          </div>
        )}

        <div>
          <h3 className="font-chalk text-2xl font-bold text-amber-900">{title}</h3>
          <p className="text-xs text-stone-500 mt-0.5">{description}</p>
        </div>

        <div className="flex items-end gap-1">
          <span className="font-chalk text-4xl font-bold text-stone-800">{price}</span>
          {period && <span className="text-stone-500 text-sm mb-1">{period}</span>}
        </div>

        <ul className="flex flex-col gap-2">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm text-stone-700">
              <CheckCircle size={14} className="shrink-0 mt-0.5 text-green-600" />
              {f}
            </li>
          ))}
        </ul>

        <Link
          to={ctaLink}
          className="mt-auto py-2.5 text-center font-chalk font-semibold text-base rounded transition-all duration-150"
          style={{
            backgroundColor: highlighted ? '#f5d94e' : '#1a3828',
            color: highlighted ? '#1a2e10' : '#e8e4d9',
            boxShadow: highlighted ? '0 3px 0 #b8a020' : '0 3px 0 #0d1a10',
          }}
        >
          {cta}
        </Link>
      </div>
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

// ── Main component ─────────────────────────────────────────────────────────────
export default function Home() {
  const isAuthenticated = useIsAuthenticated()

  return (
    <div className="min-h-screen" style={{ position: 'relative' }}>
      <ChalkDecor />

      {/* ── Board frame / Nav ── */}
      <header className="sticky top-0 z-50 board-frame">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Logo />
          <nav className="flex items-center gap-3">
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
            <span className="text-chalk-yellow text-sm font-chalk">🔗 Import LinkedIn · 📝 Optimise CV · 🔍 Find Jobs</span>
          </div>

          <h1 className="font-chalk font-bold text-chalk leading-tight"
            style={{ fontSize: 'clamp(2.8rem, 7vw, 5rem)', textShadow: '2px 2px 0 rgba(0,0,0,0.3)' }}>
            Pin Your Dream Job{' '}
            <span className="chalk-text-yellow chalk-underline">to the Board</span>
          </h1>

          <p className="mt-6 text-lg text-chalk-dim leading-relaxed max-w-2xl mx-auto font-sans">
            Import your LinkedIn profile, let AI optimise your CV and score it for ATS,
            then search real job listings across{' '}
            <span className="text-chalk-yellow font-medium">14 countries</span>{' '}
            — all in one place.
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
                style={{ background: 'rgba(232,228,217,0.1)', border: '1px solid rgba(232,228,217,0.2)', color: '#e8e4d9' }}>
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

      {/* ── Features — papers pinned to board ── */}
      <section className="relative py-20 px-6">
        {/* Animated chalk text — HTML so position matches layout at all sizes */}
        <style>{`
          @keyframes chalkReveal {
            0%,100% { clip-path: inset(0 100% 0 0); opacity: 0; }
            5%       { opacity: 0.58; }
            38%,80%  { clip-path: inset(0 0% 0 0); opacity: 0.58; }
            98%      { clip-path: inset(0 100% 0 0); opacity: 0; }
          }
          @keyframes chalkLine {
            0%,4%,100% { width: 0; opacity: 0; }
            8%,80%     { width: 100%; opacity: 0.45; }
            98%        { width: 0; opacity: 0; }
          }
        `}</style>
        <div aria-hidden="true" style={{
          position: 'absolute', top: '-28px', left: '7.5%',
          transform: 'rotate(-2.5deg)', pointerEvents: 'none', zIndex: 0,
        }}>
          <div style={{
            fontFamily: "'Caveat', cursive",
            fontSize: 'clamp(22px, 3vw, 30px)',
            color: '#f5d94e', whiteSpace: 'nowrap', lineHeight: 1, paddingRight: '8px',
            animation: 'chalkReveal 10s 2s infinite',
            clipPath: 'inset(0 100% 0 0)', opacity: 0,
          }}>
            You're almost perfect, just need a perfect resume
          </div>
          <div style={{
            height: '2px', background: '#e8e4d9', borderRadius: '2px',
            width: 0, opacity: 0, marginTop: '4px',
            animation: 'chalkLine 10s 2s infinite',
          }} />
        </div>

        <div className="max-w-6xl mx-auto">
          <h2 className="text-center font-chalk text-4xl chalk-text mb-4">
            Everything on One Board 📚
          </h2>
          <p className="text-center text-chalk-dim mb-16 font-sans">
            Five tools. One workflow. From LinkedIn profile to job offer.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mb-10">
            <FeatureCard
              icon="🔗"
              title="LinkedIn Import"
              description="Download your LinkedIn profile as a PDF and upload it here. TackBoard fills your entire CV form instantly — no copy-pasting, completely free."
              pinColor="blue"
              Preview={LinkedInPreview}
              rotation={0.6}
            />
            <FeatureCard
              icon="📝"
              title="CV Rewriting"
              description="AI rewrites your bullet points to match a job description, using the exact keywords ATS systems scan for. Before-and-after scoring included."
              pinColor="red"
              Preview={RewritePreview}
              rotation={-0.8}
            />
            <FeatureCard
              icon="🎯"
              title="ATS Score"
              description="Get a before-and-after ATS compatibility score. See which keywords you're missing and which you've nailed for this specific role."
              pinColor="yellow"
              Preview={ATSPreview}
              rotation={0.5}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 max-w-2xl mx-auto">
            <FeatureCard
              icon="✉️"
              title="Cover Letter"
              description="Generate a tailored cover letter for any job in seconds. Incorporates keywords from the job posting automatically."
              pinColor="green"
              Preview={CoverLetterPreview}
              rotation={-0.4}
            />
            <FeatureCard
              icon="🔍"
              title="Job Search"
              description="Paste your CV, pick your cities — TackBoard searches real job listings across 14 countries and ranks them by how well they match your skills."
              pinColor="red"
              Preview={null}
              rotation={0.7}
            />
          </div>
        </div>
      </section>

      {/* ── How it works — steps on board ── */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-center font-chalk text-4xl chalk-text mb-16">
            How It Works 🖊️
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { n: '①', title: 'Import from LinkedIn', desc: 'Download your LinkedIn PDF and upload it — your CV form fills in seconds. Or paste your CV directly.' },
              { n: '②', title: 'Optimise your CV', desc: 'Paste a job description. AI rewrites your bullets, scores ATS compatibility, and writes a cover letter.' },
              { n: '③', title: 'Search for jobs', desc: 'Pick up to 5 cities across 14 countries. We find real listings ranked by how well they match your CV.' },
              { n: '④', title: 'Apply with confidence', desc: 'Click Apply on any matched job. Your CV is already tailored — you\'re ready to send.' },
            ].map(({ n, title, desc }) => (
              <div
                key={n}
                className="group flex flex-col items-center gap-3 text-center px-6 py-8 rounded-lg cursor-default transition-all duration-200"
                style={{
                  background: 'rgba(245,217,78,0)',
                  border: '1px solid transparent',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(232,228,217,0.12)'
                  e.currentTarget.style.border = '1px solid rgba(245,217,78,0.35)'
                  e.currentTarget.style.transform = 'translateY(-4px)'
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.3)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(245,217,78,0)'
                  e.currentTarget.style.border = '1px solid transparent'
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                <span className="font-chalk text-5xl text-chalk-yellow transition-all duration-200 group-hover:scale-110" style={{ textShadow: '0 0 12px rgba(245,217,78,0.3)' }}>
                  {n}
                </span>
                <h3 className="font-chalk text-xl text-chalk font-semibold">{title}</h3>
                <p className="text-sm text-chalk-dim font-sans">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* chalk divider */}
      <div className="max-w-5xl mx-auto px-6">
        <hr className="chalk-divider" />
      </div>

      {/* ── Pricing ── */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-center font-chalk text-4xl chalk-text mb-4">
            Tuition 💰
          </h2>
          <p className="text-center text-chalk-dim mb-20 font-sans">
            Start free. Pay only when you need more lessons.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-center">
            <PricingCard
              title="Free Audit"
              price="$0"
              description="Try it, no card needed"
              features={['3 resume optimizations', 'ATS score', 'Keyword analysis', 'Cover letter', 'PDF / DOCX download']}
              cta="Enroll Free"
              ctaLink="/login"
              pinColor="blue"
            />
            <PricingCard
              title="Pay-as-you-go"
              price="$4"
              period="/ 10 credits"
              description="Pay only when you study"
              features={['10 credits pack', 'ATS score', 'Keyword analysis', 'Cover letter', 'PDF / DOCX download', 'Optimization history']}
              cta="Buy Credits — $4"
              ctaLink="/login"
              pinColor="yellow"
              highlighted
            />
            <PricingCard
              title="Pro Student"
              price="$14"
              period="/ month"
              description="For serious job seekers"
              features={['Unlimited optimizations', 'Priority processing', 'ATS score', 'Keyword analysis', 'Cover letter', 'Full history', 'Email support']}
              cta="Subscribe — $14/mo"
              ctaLink="/login"
              pinColor="green"
            />
          </div>
        </div>
      </section>

      {/* ── Footer — board frame bottom ── */}
      <footer className="board-frame border-t-2 border-board-frame py-10 px-6 mt-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <MapPin size={28} className="text-pin-red drop-shadow" style={{ color: '#e63946' }} />
            <span className="font-chalk font-bold chalk-text text-3xl">TackBoard</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="https://www.linkedin.com/in/tomáš-jenčík-1b7021243" target="_blank" rel="noopener noreferrer" title="LinkedIn" style={{ color: '#0a66c2', opacity: 0.8 }} className="hover:opacity-100 transition-opacity flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                <rect x="2" y="9" width="4" height="12"/>
                <circle cx="4" cy="4" r="2"/>
              </svg>
            </a>
            <a href="https://github.com/xjencikt" target="_blank" rel="noopener noreferrer" title="GitHub" className="hover:opacity-100 transition-opacity flex items-center" style={{ color: '#e8e4d9', opacity: 0.7 }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
              </svg>
            </a>
            <p className="text-base text-chalk-dim opacity-60 font-sans">
              © {new Date().getFullYear()} TackBoard. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
