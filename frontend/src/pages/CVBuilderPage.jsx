import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, LayoutDashboard, LogOut, Plus, Trash2, Sparkles, Download, FileText } from 'lucide-react'
import { useCurrentUser, useLogout } from '../hooks/useAuth'
import { usePolishCV } from '../hooks/useCVBuilder'
import toast from 'react-hot-toast'

// ── Helpers ───────────────────────────────────────────────────────────────────
function uid() { return Math.random().toString(36).slice(2) }

const emptyExp = () => ({
  id: uid(), title: '', company: '', location: '',
  startDate: '', endDate: '', current: false, description: '',
})
const emptyEdu = () => ({
  id: uid(), degree: '', school: '', location: '',
  startDate: '', endDate: '', gpa: '',
})

const initialCV = {
  personal: { name: '', email: '', phone: '', location: '', linkedin: 'www.linkedin.com/in/tomáš-jenčík-1b7021243', github: 'https://github.com/xjencikt', website: '' },
  summary: '',
  experience: [],
  education: [],
  skills: '',   // comma-separated string for easy editing
}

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

// ── Section header ────────────────────────────────────────────────────────────
function SectionHeader({ children }) {
  return (
    <h3 className="font-chalk text-lg font-bold mb-3 pb-1 border-b border-stone-200" style={{ color: '#3a2c10' }}>
      {children}
    </h3>
  )
}

// ── Input helpers ─────────────────────────────────────────────────────────────
function Field({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div>
      <label className="paper-label">{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="chalk-input"
      />
    </div>
  )
}

function TextArea({ label, value, onChange, placeholder, rows = 3 }) {
  return (
    <div>
      {label && <label className="paper-label">{label}</label>}
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="chalk-input w-full resize-none"
      />
    </div>
  )
}

// ── CV Preview ────────────────────────────────────────────────────────────────
function CVPreview({ cv, polished }) {
  const p = cv.personal
  const skills = cv.skills.split(',').map(s => s.trim()).filter(Boolean)
  const summary = polished?.polished_summary || cv.summary
  const polishedMap = Object.fromEntries((polished?.polished_experience || []).map(e => [e.id, e.bullets]))

  return (
    <div className="cv-print-area bg-white text-stone-900 p-10 min-h-[700px] font-sans" style={{ fontFamily: 'Georgia, serif', fontSize: '13px', lineHeight: '1.5' }}>

      {/* Header */}
      <div style={{ position: 'relative' }} className="text-center mb-5 pb-4 border-b-2 border-stone-800">
        {/* LinkedIn & GitHub icons — top-right corner */}
        {(p.linkedin || p.github) && (
          <div style={{ position: 'absolute', top: '2px', right: '0', display: 'flex', gap: '8px', alignItems: 'center' }}>
            {p.linkedin && (
              <a href={p.linkedin.startsWith('http') ? p.linkedin : `https://${p.linkedin}`} target="_blank" rel="noopener noreferrer" style={{ color: '#0a66c2', display: 'flex', alignItems: 'center' }} title="LinkedIn">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
                  <rect x="2" y="9" width="4" height="12"/>
                  <circle cx="4" cy="4" r="2"/>
                </svg>
              </a>
            )}
            {p.github && (
              <a href={p.github.startsWith('http') ? p.github : `https://${p.github}`} target="_blank" rel="noopener noreferrer" style={{ color: '#24292e', display: 'flex', alignItems: 'center' }} title="GitHub">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
                </svg>
              </a>
            )}
          </div>
        )}
        <h1 style={{ fontSize: '22px', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '4px' }}>
          {p.name || 'Your Name'}
        </h1>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-stone-600" style={{ fontSize: '12px' }}>
          {p.email && <span>{p.email}</span>}
          {p.phone && <span>{p.phone}</span>}
          {p.location && <span>{p.location}</span>}
          {p.website && <span>{p.website}</span>}
        </div>
      </div>

      {/* Summary */}
      {summary && (
        <div className="mb-5">
          <h2 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid #888', paddingBottom: '2px', marginBottom: '6px' }}>
            Professional Summary
          </h2>
          <p style={{ textAlign: 'justify' }}>{summary}</p>
        </div>
      )}

      {/* Experience */}
      {cv.experience.length > 0 && (
        <div className="mb-5">
          <h2 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid #888', paddingBottom: '2px', marginBottom: '6px' }}>
            Experience
          </h2>
          {cv.experience.map(exp => {
            const bullets = polishedMap[exp.id]
            const dateRange = [exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')
            return (
              <div key={exp.id} className="mb-4">
                <div className="flex justify-between items-baseline">
                  <span style={{ fontWeight: 700 }}>{exp.title || 'Job Title'}</span>
                  <span style={{ fontSize: '12px', color: '#555' }}>{dateRange}</span>
                </div>
                <div style={{ fontStyle: 'italic', color: '#444', marginBottom: '4px' }}>
                  {[exp.company, exp.location].filter(Boolean).join(', ')}
                </div>
                {bullets ? (
                  <ul style={{ paddingLeft: '16px', listStyleType: 'disc' }}>
                    {bullets.map((b, i) => <li key={i} style={{ marginBottom: '2px' }}>{b}</li>)}
                  </ul>
                ) : exp.description ? (
                  <p>{exp.description}</p>
                ) : null}
              </div>
            )
          })}
        </div>
      )}

      {/* Education */}
      {cv.education.length > 0 && (
        <div className="mb-5">
          <h2 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid #888', paddingBottom: '2px', marginBottom: '6px' }}>
            Education
          </h2>
          {cv.education.map(edu => {
            const dateRange = [edu.startDate, edu.endDate].filter(Boolean).join(' – ')
            return (
              <div key={edu.id} className="mb-3">
                <div className="flex justify-between items-baseline">
                  <span style={{ fontWeight: 700 }}>{edu.degree || 'Degree'}</span>
                  <span style={{ fontSize: '12px', color: '#555' }}>{dateRange}</span>
                </div>
                <div style={{ fontStyle: 'italic', color: '#444' }}>
                  {[edu.school, edu.location].filter(Boolean).join(', ')}
                  {edu.gpa && <span className="ml-2">GPA: {edu.gpa}</span>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <div>
          <h2 style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', borderBottom: '1px solid #888', paddingBottom: '2px', marginBottom: '6px' }}>
            Skills
          </h2>
          <p>{skills.join(' · ')}</p>
        </div>
      )}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function CVBuilderPage() {
  const { data: user, isLoading } = useCurrentUser()
  const logout = useLogout()
  const polishMutation = usePolishCV()
  const printRef = useRef()

  const [cv, setCV] = useState(initialCV)
  const [polished, setPolished] = useState(null)

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="font-chalk text-2xl chalk-text animate-pulse">Loading the board…</span>
      </div>
    )
  }

  // ── Update helpers ──
  function setPersonal(field, val) {
    setCV(c => ({ ...c, personal: { ...c.personal, [field]: val } }))
  }
  function addExp() { setCV(c => ({ ...c, experience: [...c.experience, emptyExp()] })) }
  function updateExp(id, field, val) {
    setCV(c => ({ ...c, experience: c.experience.map(e => e.id === id ? { ...e, [field]: val } : e) }))
  }
  function removeExp(id) { setCV(c => ({ ...c, experience: c.experience.filter(e => e.id !== id) })) }
  function addEdu() { setCV(c => ({ ...c, education: [...c.education, emptyEdu()] })) }
  function updateEdu(id, field, val) {
    setCV(c => ({ ...c, education: c.education.map(e => e.id === id ? { ...e, [field]: val } : e) }))
  }
  function removeEdu(id) { setCV(c => ({ ...c, education: c.education.filter(e => e.id !== id) })) }

  // ── AI Polish ──
  async function handlePolish() {
    const payload = {
      personal: cv.personal,
      summary: cv.summary,
      experience: cv.experience.map(e => ({
        id: e.id, title: e.title, company: e.company, location: e.location,
        start_date: e.startDate, end_date: e.endDate, current: e.current,
        description: e.description,
      })),
      education: cv.education.map(e => ({
        id: e.id, degree: e.degree, school: e.school, location: e.location,
        start_date: e.startDate, end_date: e.endDate, gpa: e.gpa,
      })),
      skills: cv.skills.split(',').map(s => s.trim()).filter(Boolean),
    }

    try {
      const result = await polishMutation.mutateAsync(payload)
      setPolished(result)
      toast.success('CV polished by AI!')
    } catch (err) {
      const msg = err?.response?.data?.detail?.message || err?.response?.data?.detail || 'Polish failed'
      toast.error(msg)
    }
  }

  // ── Print / PDF ──
  function handleDownload() {
    window.print()
  }

  return (
    <>
      {/* Print CSS */}
      <style>{`
        @media print {
          body { margin: 0 !important; background: white !important; }
          .no-print { display: none !important; }
          .cv-print-area { box-shadow: none !important; padding: 0 !important; }
        }
      `}</style>

      <div className="min-h-screen flex flex-col no-print-wrapper">
        <div className="no-print">
          <AppNav user={user} onLogout={logout} />
        </div>

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-10">

          {/* Page title */}
          <div className="no-print text-center mb-10">
            <h1 className="font-chalk text-4xl chalk-text">Build Your CV 📝</h1>
            <p className="text-chalk-dim mt-2 font-sans text-sm">Fill in your details, polish with AI, then download as PDF.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

            {/* ── LEFT — Form ── */}
            <div className="no-print space-y-6">

              {/* Personal */}
              <div className="paper-card-clean" style={{ transform: 'rotate(-0.3deg)' }}>
                <SectionHeader>👤 Personal Info</SectionHeader>
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2"><Field label="Full Name" value={cv.personal.name} onChange={v => setPersonal('name', v)} placeholder="Jane Smith" /></div>
                  <Field label="Email" value={cv.personal.email} onChange={v => setPersonal('email', v)} placeholder="jane@email.com" type="email" />
                  <Field label="Phone" value={cv.personal.phone} onChange={v => setPersonal('phone', v)} placeholder="+1 555 000 0000" />
                  <Field label="Location" value={cv.personal.location} onChange={v => setPersonal('location', v)} placeholder="New York, NY" />
                  <Field label="LinkedIn" value={cv.personal.linkedin} onChange={v => setPersonal('linkedin', v)} placeholder="linkedin.com/in/jane" />
                  <Field label="GitHub" value={cv.personal.github} onChange={v => setPersonal('github', v)} placeholder="github.com/jane" />
                  <div className="col-span-2"><Field label="Website (optional)" value={cv.personal.website} onChange={v => setPersonal('website', v)} placeholder="janesmith.dev" /></div>
                </div>
              </div>

              {/* Summary */}
              <div className="paper-card-clean" style={{ transform: 'rotate(0.2deg)' }}>
                <SectionHeader>📋 Professional Summary</SectionHeader>
                <TextArea
                  value={cv.summary}
                  onChange={v => setCV(c => ({ ...c, summary: v }))}
                  placeholder="Write a short summary, or leave it blank and let AI write one for you."
                  rows={4}
                />
              </div>

              {/* Experience */}
              <div className="paper-card-clean" style={{ transform: 'rotate(-0.2deg)' }}>
                <SectionHeader>💼 Work Experience</SectionHeader>
                <div className="space-y-5">
                  {cv.experience.map((exp, i) => (
                    <div key={exp.id} className="border border-stone-200 rounded p-3 relative">
                      <button onClick={() => removeExp(exp.id)} className="absolute top-2 right-2 text-stone-400 hover:text-red-500 transition-colors" title="Remove">
                        <Trash2 size={14} />
                      </button>
                      <p className="text-xs font-semibold text-stone-400 mb-2 uppercase tracking-wide">Position {i + 1}</p>
                      <div className="grid grid-cols-2 gap-2">
                        <Field label="Job Title" value={exp.title} onChange={v => updateExp(exp.id, 'title', v)} placeholder="Software Engineer" />
                        <Field label="Company" value={exp.company} onChange={v => updateExp(exp.id, 'company', v)} placeholder="Acme Corp" />
                        <Field label="Start" value={exp.startDate} onChange={v => updateExp(exp.id, 'startDate', v)} placeholder="Jan 2022" />
                        <Field label="End" value={exp.endDate} onChange={v => updateExp(exp.id, 'endDate', v)} placeholder="Present" />
                        <div className="col-span-2"><Field label="Location" value={exp.location} onChange={v => updateExp(exp.id, 'location', v)} placeholder="New York, NY" /></div>
                        <div className="col-span-2">
                          <TextArea
                            label="Description (AI will convert to bullets)"
                            value={exp.description}
                            onChange={v => updateExp(exp.id, 'description', v)}
                            placeholder="Describe what you did. Don't worry about bullet format — AI will handle it."
                            rows={3}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  <button onClick={addExp} className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-700 transition-colors font-sans">
                    <Plus size={14} /> Add position
                  </button>
                </div>
              </div>

              {/* Education */}
              <div className="paper-card-clean" style={{ transform: 'rotate(0.3deg)' }}>
                <SectionHeader>🎓 Education</SectionHeader>
                <div className="space-y-4">
                  {cv.education.map((edu, i) => (
                    <div key={edu.id} className="border border-stone-200 rounded p-3 relative">
                      <button onClick={() => removeEdu(edu.id)} className="absolute top-2 right-2 text-stone-400 hover:text-red-500 transition-colors" title="Remove">
                        <Trash2 size={14} />
                      </button>
                      <p className="text-xs font-semibold text-stone-400 mb-2 uppercase tracking-wide">Entry {i + 1}</p>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="col-span-2"><Field label="Degree / Qualification" value={edu.degree} onChange={v => updateEdu(edu.id, 'degree', v)} placeholder="B.Sc. Computer Science" /></div>
                        <Field label="School" value={edu.school} onChange={v => updateEdu(edu.id, 'school', v)} placeholder="MIT" />
                        <Field label="Location" value={edu.location} onChange={v => updateEdu(edu.id, 'location', v)} placeholder="Cambridge, MA" />
                        <Field label="Start" value={edu.startDate} onChange={v => updateEdu(edu.id, 'startDate', v)} placeholder="Sep 2018" />
                        <Field label="End" value={edu.endDate} onChange={v => updateEdu(edu.id, 'endDate', v)} placeholder="Jun 2022" />
                        <div className="col-span-2"><Field label="GPA (optional)" value={edu.gpa} onChange={v => updateEdu(edu.id, 'gpa', v)} placeholder="3.8 / 4.0" /></div>
                      </div>
                    </div>
                  ))}
                  <button onClick={addEdu} className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-700 transition-colors font-sans">
                    <Plus size={14} /> Add education
                  </button>
                </div>
              </div>

              {/* Skills */}
              <div className="paper-card-clean" style={{ transform: 'rotate(-0.15deg)' }}>
                <SectionHeader>🛠 Skills</SectionHeader>
                <TextArea
                  value={cv.skills}
                  onChange={v => setCV(c => ({ ...c, skills: v }))}
                  placeholder="Python, React, SQL, Docker, Leadership, …  (comma-separated)"
                  rows={2}
                />
              </div>

              {/* Polish button */}
              <button
                onClick={handlePolish}
                disabled={polishMutation.isPending}
                className="btn-chalk w-full py-3 text-base"
              >
                <Sparkles size={18} />
                {polishMutation.isPending ? 'Polishing…' : 'Polish with AI (1 credit)'}
              </button>
            </div>

            {/* ── RIGHT — Preview ── */}
            <div className="relative pt-5">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10 w-7 h-7 rounded-full flex items-center justify-center"
                style={{ background: 'radial-gradient(circle at 38% 35%, #5fe8b0, #1a8c5c)', boxShadow: '0 4px 8px rgba(0,0,0,0.55)' }}>
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'radial-gradient(circle at 40% 40%, rgba(255,255,255,0.6), rgba(255,255,255,0.1))' }} />
              </div>
              <div className="paper-card-clean shadow-paper-lg" style={{ transform: 'rotate(0.3deg)', padding: 0, overflow: 'hidden' }}>

                {/* Preview toolbar */}
                <div className="no-print flex items-center justify-between px-5 py-3 border-b border-stone-200 bg-stone-50">
                  <span className="font-chalk text-base font-bold" style={{ color: '#3a2c10' }}>
                    📄 CV Preview {polished && <span className="text-green-600 text-sm ml-1">✨ AI polished</span>}
                  </span>
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors"
                  >
                    <Download size={14} /> Download PDF
                  </button>
                </div>

                <div ref={printRef}>
                  <CVPreview cv={cv} polished={polished} />
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </>
  )
}
