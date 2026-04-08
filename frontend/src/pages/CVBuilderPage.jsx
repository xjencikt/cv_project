import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, LayoutDashboard, LogOut, Plus, Trash2, Sparkles, Download, FileText, Linkedin, Upload, X, Search } from 'lucide-react'
import { useCurrentUser, useLogout } from '../hooks/useAuth'
import { usePolishCV, useImportLinkedIn } from '../hooks/useCVBuilder'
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
  personal: { name: '', email: '', phone: '', location: '', linkedin: '', github: '', website: '' },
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
          <Link to="/jobs" className="flex items-center gap-1.5 text-sm text-chalk-dim hover:text-chalk transition-colors font-sans">
            <Search size={14} /> Find jobs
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
const cvFont = "'Times New Roman', Times, serif"

const sectionStyle = {
  fontSize: '10.5px',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.13em',
  color: '#111',
  borderBottom: '1.5px solid #111',
  paddingBottom: '3px',
  marginBottom: '8px',
}

function CVPreview({ cv, polished }) {
  const p = cv.personal
  const skills = cv.skills.split(',').map(s => s.trim()).filter(Boolean)
  const summary = polished?.polished_summary || cv.summary
  const polishedMap = Object.fromEntries((polished?.polished_experience || []).map(e => [e.id, e.bullets]))

  const contactItems = [p.email, p.phone, p.location, p.linkedin, p.github, p.website].filter(Boolean)

  return (
    <div
      className="cv-print-area bg-white"
      style={{ fontFamily: cvFont, fontSize: '11px', lineHeight: '1.5', color: '#111', padding: '40px 48px', minHeight: '700px' }}
    >
      {/* Name */}
      <div style={{ textAlign: 'center', marginBottom: '6px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', margin: 0 }}>
          {p.name || 'YOUR NAME'}
        </h1>
      </div>

      {/* Contact row */}
      {contactItems.length > 0 && (
        <div style={{ textAlign: 'center', fontSize: '10px', color: '#333', marginBottom: '4px' }}>
          {contactItems.join('  |  ')}
        </div>
      )}

      {/* Full-width rule under header */}
      <div style={{ borderBottom: '2px solid #111', marginBottom: '14px', marginTop: '8px' }} />

      {/* Summary */}
      {summary && (
        <div style={{ marginBottom: '14px' }}>
          <h2 style={sectionStyle}>Summary</h2>
          <p style={{ margin: 0, textAlign: 'justify' }}>{summary}</p>
        </div>
      )}

      {/* Experience */}
      {cv.experience.length > 0 && (
        <div style={{ marginBottom: '14px' }}>
          <h2 style={sectionStyle}>Experience</h2>
          {cv.experience.map(exp => {
            const bullets = polishedMap[exp.id]
            const dateRange = [exp.startDate, exp.current ? 'Present' : exp.endDate].filter(Boolean).join(' – ')
            return (
              <div key={exp.id} style={{ marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontWeight: 700, fontSize: '11.5px' }}>{exp.title || 'Job Title'}</span>
                  <span style={{ fontSize: '10px', color: '#444', whiteSpace: 'nowrap', marginLeft: '8px' }}>{dateRange}</span>
                </div>
                <div style={{ fontStyle: 'italic', color: '#444', fontSize: '10.5px', marginBottom: '4px' }}>
                  {[exp.company, exp.location].filter(Boolean).join(', ')}
                </div>
                {bullets ? (
                  <ul style={{ margin: 0, paddingLeft: '18px' }}>
                    {bullets.map((b, i) => <li key={i} style={{ marginBottom: '2px' }}>{b}</li>)}
                  </ul>
                ) : exp.description ? (
                  <p style={{ margin: 0 }}>{exp.description}</p>
                ) : null}
              </div>
            )
          })}
        </div>
      )}

      {/* Education */}
      {cv.education.length > 0 && (
        <div style={{ marginBottom: '14px' }}>
          <h2 style={sectionStyle}>Education</h2>
          {cv.education.map(edu => {
            const dateRange = [edu.startDate, edu.endDate].filter(Boolean).join(' – ')
            return (
              <div key={edu.id} style={{ marginBottom: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontWeight: 700, fontSize: '11.5px' }}>{edu.degree || 'Degree'}</span>
                  <span style={{ fontSize: '10px', color: '#444', whiteSpace: 'nowrap', marginLeft: '8px' }}>{dateRange}</span>
                </div>
                <div style={{ fontStyle: 'italic', color: '#444', fontSize: '10.5px' }}>
                  {[edu.school, edu.location].filter(Boolean).join(', ')}
                  {edu.gpa ? `  ·  GPA: ${edu.gpa}` : ''}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <div>
          <h2 style={sectionStyle}>Skills</h2>
          <p style={{ margin: 0 }}>{skills.join('  ·  ')}</p>
        </div>
      )}
    </div>
  )
}

// ── LinkedIn Import Modal ─────────────────────────────────────────────────────
function LinkedInImportModal({ onClose, onImport }) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef()
  const importMutation = useImportLinkedIn()

  async function handleFile(file) {
    if (!file || file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file.')
      return
    }
    try {
      const data = await importMutation.mutateAsync(file)
      onImport(data)
      toast.success('LinkedIn profile imported!')
      onClose()
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Import failed. Try again.'
      toast.error(msg)
    }
  }

  function onDrop(e) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.65)' }}
      onClick={onClose}
    >
      <div
        className="paper-card-clean w-full max-w-md relative"
        style={{ transform: 'rotate(-0.3deg)' }}
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-stone-400 hover:text-stone-700 transition-colors"
        >
          <X size={16} />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded flex items-center justify-center" style={{ background: '#0077b5' }}>
            <Linkedin size={16} color="white" />
          </div>
          <h2 className="font-chalk text-xl font-bold" style={{ color: '#3a2c10' }}>Import from LinkedIn</h2>
        </div>

        <p className="text-sm text-stone-600 mb-5 font-sans">
          LinkedIn doesn't share your data directly, but you can download your own profile as a PDF and upload it here.
        </p>

        {/* Steps */}
        <ol className="space-y-3 mb-6">
          {[
            { n: '1', text: <>Go to your <strong>LinkedIn profile</strong> page</> },
            { n: '2', text: <>Click <strong>More</strong> → <strong>Save to PDF</strong></> },
            { n: '3', text: 'Upload the downloaded PDF below' },
          ].map(({ n, text }) => (
            <li key={n} className="flex items-start gap-3 text-sm text-stone-700 font-sans">
              <span
                className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ background: '#0077b5', marginTop: '1px' }}
              >
                {n}
              </span>
              <span>{text}</span>
            </li>
          ))}
        </ol>

        {/* Drop zone */}
        <div
          className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors"
          style={{
            borderColor: dragging ? '#0077b5' : '#d6cdb8',
            background: dragging ? 'rgba(0,119,181,0.06)' : 'rgba(0,0,0,0.02)',
          }}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={e => handleFile(e.target.files?.[0])}
          />
          {importMutation.isPending ? (
            <p className="text-sm text-stone-500 font-sans animate-pulse">Parsing your LinkedIn profile…</p>
          ) : (
            <>
              <Upload size={24} className="mx-auto mb-2 text-stone-400" />
              <p className="text-sm font-medium text-stone-600 font-sans">Drop your LinkedIn PDF here</p>
              <p className="text-xs text-stone-400 mt-1 font-sans">or click to browse</p>
            </>
          )}
        </div>

        <p className="text-[11px] text-stone-400 mt-3 text-center font-sans">
          Free · No credit used · Your data stays private
        </p>
      </div>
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
  const [showLinkedIn, setShowLinkedIn] = useState(false)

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

  // ── LinkedIn Import ──
  function handleLinkedInImport(data) {
    setCV({
      personal: {
        name: data.personal?.name || '',
        email: data.personal?.email || '',
        phone: data.personal?.phone || '',
        location: data.personal?.location || '',
        linkedin: data.personal?.linkedin || '',
        github: data.personal?.github || '',
        website: data.personal?.website || '',
      },
      summary: data.summary || '',
      experience: (data.experience || []).map(e => ({
        id: e.id || uid(),
        title: e.title || '',
        company: e.company || '',
        location: e.location || '',
        startDate: e.startDate || '',
        endDate: e.endDate || '',
        current: !!e.current,
        description: e.description || '',
      })),
      education: (data.education || []).map(e => ({
        id: e.id || uid(),
        degree: e.degree || '',
        school: e.school || '',
        location: e.location || '',
        startDate: e.startDate || '',
        endDate: e.endDate || '',
        gpa: e.gpa || '',
      })),
      skills: data.skills || '',
    })
    setPolished(null)
  }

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
    const content = printRef.current.innerHTML
    const win = window.open('', '_blank', 'width=900,height=1200')
    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${cv.personal.name || 'CV'}</title>
  <style>
    @page { size: A4; margin: 15mm 18mm; margin-header: 0; margin-footer: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; background: white; }
    ul { margin: 0; padding-left: 18px; }
    li { margin-bottom: 2px; }
    p { margin: 0; }
    h1, h2 { margin: 0; }
    .cv-print-area { min-height: unset !important; }
  </style>
</head>
<body>${content}</body>
</html>`)
    win.document.close()
    win.focus()
    setTimeout(() => {
      win.print()
      win.close()
    }, 300)
  }

  return (
    <>
      {showLinkedIn && (
        <LinkedInImportModal
          onClose={() => setShowLinkedIn(false)}
          onImport={handleLinkedInImport}
        />
      )}

      <div className="min-h-screen flex flex-col no-print-wrapper">
        <div className="no-print">
          <AppNav user={user} onLogout={logout} />
        </div>

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-10">

          {/* Page title */}
          <div className="no-print text-center mb-10">
            <h1 className="font-chalk text-4xl chalk-text">Build Your CV 📝</h1>
            <p className="text-chalk-dim mt-2 font-sans text-sm">Fill in your details, polish with AI, then download as PDF.</p>
            <button
              onClick={() => setShowLinkedIn(true)}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded font-sans text-sm font-semibold text-white transition-all hover:opacity-90 active:scale-95"
              style={{ background: '#0077b5', boxShadow: '0 3px 0 #005a8b' }}
            >
              <Linkedin size={16} />
              Import from LinkedIn PDF
            </button>
            <p className="text-xs text-chalk-dim opacity-60 mt-2 font-sans">Free · No credit used</p>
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
              <div className="shadow-lg border border-stone-200 rounded" style={{ padding: 0, overflow: 'hidden', background: 'white' }}>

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
