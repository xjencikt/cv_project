import { useState } from 'react'
import ReactDiffViewer, { DiffMethod } from 'react-diff-viewer-continued'
import { Download, TrendingUp, TrendingDown } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'
import CoverLetter from './CoverLetter'
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx'
import { saveAs } from 'file-saver'

// ── ATS score badge (on paper) ────────────────────────────────────────────────
function ScoreBadge({ score, label, variant }) {
  const pct = Math.round(score ?? 0)
  return (
    <div className={clsx(
      'flex flex-col items-center gap-0.5 px-5 py-3 rounded',
      variant === 'after'
        ? 'bg-green-100 border-2 border-green-400'
        : 'bg-stone-100 border-2 border-stone-300'
    )} style={{ color: variant === 'after' ? '#1a5c2a' : '#4a3820' }}>
      <span className="font-chalk text-2xl font-bold">{pct}%</span>
      <span className="text-xs font-medium font-sans opacity-80">{label}</span>
    </div>
  )
}

// ── Keyword badge ──────────────────────────────────────────────────────────────
function KeywordBadge({ word, matched }) {
  return (
    <span className={clsx(
      'chalk-badge font-sans',
      matched
        ? 'bg-green-100 text-green-800 border border-green-400'
        : 'bg-red-100 text-red-800 border border-red-300'
    )}>
      {matched ? '✓' : '✗'} {word}
    </span>
  )
}

// ── Resume diff tab ────────────────────────────────────────────────────────────
function ResumeTab({ result }) {
  // Flatten all bullets from the rewritten experience for the diff view
  const rewrittenText = (result.rewritten_experience ?? [])
    .flatMap((job) => [`${job.title ?? ''} @ ${job.company ?? ''}`, ...(job.bullets ?? [])])
    .join('\n')
  // Original bullets come from parsed_resume experience
  const originalText = (result.parsed_resume?.experience ?? [])
    .flatMap((job) => [`${job.title ?? ''} @ ${job.company ?? ''}`, ...(job.bullets ?? [])])
    .join('\n')
  const atsScoreBefore = result.ats_score_before ?? result.ats_score?.before ?? 0
  const atsScoreAfter  = result.ats_score_after  ?? result.ats_score?.after  ?? 0
  const delta = atsScoreAfter - atsScoreBefore

  return (
    <div className="flex flex-col gap-6">
      {/* ATS score row */}
      <div className="flex items-center gap-4 flex-wrap">
        <ScoreBadge score={atsScoreBefore} label="Before" variant="before" />
        <div className={clsx(
          'flex items-center gap-1 font-chalk text-lg font-bold',
          delta >= 0 ? 'text-green-700' : 'text-red-700'
        )}>
          {delta >= 0 ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
          {delta >= 0 ? '+' : ''}{Math.round(delta)}%
        </div>
        <ScoreBadge score={atsScoreAfter} label="After" variant="after" />
        <span className="text-xs font-sans ml-auto" style={{ color: '#8a7a50' }}>ATS compatibility</span>
      </div>

      {/* Diff viewer — cream paper look */}
      <div className="rounded overflow-hidden diff-viewer-wrapper"
        style={{ border: '1px solid #c4b070' }}>
        {originalText || rewrittenText ? (
          <ReactDiffViewer
            oldValue={originalText}
            newValue={rewrittenText}
            splitView={true}
            compareMethod={DiffMethod.WORDS}
            useDarkTheme={false}
            leftTitle="Original Bullets"
            rightTitle="Rewritten Bullets"
            styles={{
              variables: {
                light: {
                  diffViewerBackground:  '#fef9ec',
                  addedBackground:       '#d4f0dc',
                  addedColor:            '#1a5c2a',
                  removedBackground:     '#fde4e4',
                  removedColor:          '#7a1a1a',
                  wordAddedBackground:   '#a8e6b8',
                  wordRemovedBackground: '#f5baba',
                  titleBackground:       '#f5efd8',
                  titleColor:            '#4a3820',
                  codeFoldBackground:    '#f5efd8',
                  codeFoldContentColor:  '#8a7a50',
                },
              },
            }}
          />
        ) : (
          <div className="p-8 text-center font-sans text-sm" style={{ color: '#8a7a50' }}>
            No bullet data returned from the API.
          </div>
        )}
      </div>
    </div>
  )
}

// ── Keywords tab ───────────────────────────────────────────────────────────────
function KeywordsTab({ result }) {
  const matched = result.matched_keywords ?? []
  const missing = result.missing_keywords ?? []

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      <div>
        <h4 className="font-chalk text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: '#1a5c2a' }}>
          ✅ Matched ({matched.length})
        </h4>
        {matched.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {matched.map((kw) => <KeywordBadge key={kw} word={kw} matched />)}
          </div>
        ) : (
          <p className="text-sm font-sans" style={{ color: '#8a7a50', fontStyle: 'italic' }}>No matched keywords found.</p>
        )}
      </div>
      <div>
        <h4 className="font-chalk text-lg font-semibold mb-3 flex items-center gap-2" style={{ color: '#7a1a1a' }}>
          ❌ Missing ({missing.length})
        </h4>
        {missing.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {missing.map((kw) => <KeywordBadge key={kw} word={kw} matched={false} />)}
          </div>
        ) : (
          <p className="text-sm font-sans" style={{ color: '#1a5c2a', fontStyle: 'italic' }}>
            🎉 No important keywords missing!
          </p>
        )}
      </div>
    </div>
  )
}

// ── Main ResultsView ───────────────────────────────────────────────────────────
export default function ResultsView({ result }) {
  const [tab, setTab] = useState('resume')

  const tabs = [
    { id: 'resume',       label: '📝 Resume'       },
    { id: 'cover_letter', label: '✉️ Cover Letter'  },
    { id: 'keywords',     label: '🏷️ Keywords'      },
  ]

  const getResumeHtml = () => {
    const resume = result.parsed_resume ?? {}
    const experience = result.rewritten_experience ?? []
    const contactLine = [resume.email, resume.phone, resume.location].filter(Boolean).join(' | ')

    const expHtml = experience.map((job) => `
      <div style="margin-bottom:16px">
        <div><strong>${job.title ?? ''}${job.company ? ` — ${job.company}` : ''}</strong>${job.dates ? ` <em style="color:#666">(${job.dates})</em>` : ''}</div>
        <ul style="margin:6px 0 0 18px;padding:0">${(job.bullets ?? []).map((b) => `<li style="margin-bottom:4px">${b}</li>`).join('')}</ul>
      </div>`).join('')

    return `
      ${resume.name ? `<h1 style="text-align:center;margin:0 0 4px">${resume.name}</h1>` : ''}
      ${contactLine ? `<p style="text-align:center;color:#555;margin:0 0 20px;font-size:12px">${contactLine}</p>` : ''}
      ${resume.summary ? `<h2 style="border-bottom:1px solid #ccc;padding-bottom:3px;font-size:12px;letter-spacing:1px;text-transform:uppercase;margin:20px 0 8px">Professional Summary</h2><p style="margin:0">${resume.summary}</p>` : ''}
      ${experience.length ? `<h2 style="border-bottom:1px solid #ccc;padding-bottom:3px;font-size:12px;letter-spacing:1px;text-transform:uppercase;margin:20px 0 8px">Experience</h2>${expHtml}` : ''}
      ${(resume.skills ?? []).length ? `<h2 style="border-bottom:1px solid #ccc;padding-bottom:3px;font-size:12px;letter-spacing:1px;text-transform:uppercase;margin:20px 0 8px">Skills</h2><p style="margin:0">${resume.skills.join(', ')}</p>` : ''}
      ${(resume.education ?? []).length ? `<h2 style="border-bottom:1px solid #ccc;padding-bottom:3px;font-size:12px;letter-spacing:1px;text-transform:uppercase;margin:20px 0 8px">Education</h2><ul style="margin:0 0 0 18px;padding:0">${resume.education.map((e) => `<li>${e}</li>`).join('')}</ul>` : ''}
    `
  }

  const handleDownloadDocx = async () => {
    try {
      const resume = result.parsed_resume ?? {}
      const experience = result.rewritten_experience ?? []
      const contactLine = [resume.email, resume.phone, resume.location].filter(Boolean).join('  |  ')

      const p = (text, opts = {}) => new Paragraph({ children: [new TextRun({ text: String(text ?? ''), ...opts })] })
      const heading = (text) => new Paragraph({ children: [new TextRun({ text, bold: true, allCaps: true, size: 22 })], spacing: { before: 240, after: 80 }, border: { bottom: { style: 'single', size: 6, color: 'CCCCCC' } } })
      const blank = () => new Paragraph({ children: [new TextRun('')] })

      const children = []

      if (resume.name) {
        children.push(new Paragraph({ children: [new TextRun({ text: resume.name, bold: true, size: 36 })], alignment: AlignmentType.CENTER }))
      }
      if (contactLine) {
        children.push(new Paragraph({ children: [new TextRun({ text: contactLine, size: 20, color: '555555' })], alignment: AlignmentType.CENTER }))
      }
      children.push(blank())

      if (resume.summary) {
        children.push(heading('Professional Summary'))
        children.push(p(resume.summary))
        children.push(blank())
      }

      if (experience.length > 0) {
        children.push(heading('Experience'))
        experience.forEach((job) => {
          children.push(new Paragraph({
            children: [
              new TextRun({ text: job.title ?? '', bold: true }),
              new TextRun({ text: job.company ? `  —  ${job.company}` : '' }),
              new TextRun({ text: job.dates ? `  (${job.dates})` : '', italics: true, color: '666666' }),
            ],
            spacing: { before: 120 },
          }))
          ;(job.bullets ?? []).forEach((bullet) => {
            children.push(new Paragraph({ children: [new TextRun({ text: `• ${bullet}` })], indent: { left: 360 } }))
          })
        })
        children.push(blank())
      }

      if ((resume.skills ?? []).length > 0) {
        children.push(heading('Skills'))
        children.push(p(resume.skills.join(', ')))
        children.push(blank())
      }

      if ((resume.education ?? []).length > 0) {
        children.push(heading('Education'))
        resume.education.forEach((edu) => children.push(p(typeof edu === 'string' ? edu : JSON.stringify(edu))))
      }

      const doc = new Document({ sections: [{ children }] })
      const blob = await Packer.toBlob(doc)
      saveAs(blob, 'optimized-resume.docx')
      toast.success('DOCX downloaded!')
    } catch (err) {
      console.error('DOCX error:', err)
      toast.error('Failed to generate DOCX.')
    }
  }

  const handleDownloadPdf = () => {
    const win = window.open('', '_blank')
    if (!win) { toast.error('Pop-up blocked. Please allow pop-ups.'); return }
    win.document.write(`<!DOCTYPE html><html><head><title>Optimized Resume</title>
      <style>
        body { font-family: Georgia, serif; font-size: 13px; line-height: 1.7; max-width: 700px; margin: 50px auto; color: #111; }
        @media print { body { margin: 20px; } }
      </style></head><body>${getResumeHtml()}</body></html>`)
    win.document.close()
    setTimeout(() => win.print(), 300)
  }

  return (
    <div className="flex flex-col gap-5 h-full">
      {/* Tab bar + download buttons */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="tab-bar">
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`tab-note ${tab === id ? 'tab-note-active' : 'tab-note-inactive'}`}
              style={tab === id ? { backgroundColor: '#fef9ec', color: '#2c2416', boxShadow: '0 -2px 0 #f5d94e' } : {}}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={handleDownloadDocx}
            className="btn-paper-sm flex items-center gap-1.5">
            <Download size={13} /> DOCX
          </button>
          <button type="button" onClick={handleDownloadPdf}
            className="btn-paper-sm flex items-center gap-1.5">
            <Download size={13} /> PDF
          </button>
        </div>
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-auto scrollbar-thin">
        {tab === 'resume' && <ResumeTab result={result} />}
        {tab === 'cover_letter' && (
          <CoverLetter text={typeof result.cover_letter === 'string' ? result.cover_letter : (result.cover_letter?.cover_letter_text ?? '')} />
        )}
        {tab === 'keywords' && <KeywordsTab result={result} />}
      </div>
    </div>
  )
}
