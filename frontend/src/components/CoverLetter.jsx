import { useState } from 'react'
import { Copy, Download, Printer, Check, FileText } from 'lucide-react'
import toast from 'react-hot-toast'

// ── Word count helper ─────────────────────────────────────────────────────────
function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length
}

// ── CoverLetter component ─────────────────────────────────────────────────────
export default function CoverLetter({ text = '' }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast.success('Copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Failed to copy. Please select and copy manually.')
    }
  }

  const handleDownloadTxt = () => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = 'cover-letter.txt'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Cover letter downloaded.')
  }

  const handlePrint = () => {
    const win = window.open('', '_blank')
    if (!win) {
      toast.error('Pop-up blocked. Please allow pop-ups to print.')
      return
    }
    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Cover Letter</title>
          <style>
            body {
              font-family: Georgia, serif;
              font-size: 14px;
              line-height: 1.8;
              max-width: 680px;
              margin: 60px auto;
              color: #111;
            }
            p { margin: 0 0 1em; }
          </style>
        </head>
        <body>
          ${text
            .split('\n\n')
            .map((para) => `<p>${para.replace(/\n/g, '<br/>')}</p>`)
            .join('')}
        </body>
      </html>
    `)
    win.document.close()
    win.print()
  }

  if (!text) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <FileText size={32} className="text-slate-600" />
        <p className="text-slate-500 text-sm">No cover letter was generated.</p>
      </div>
    )
  }

  const wc   = wordCount(text)
  const read = Math.ceil(wc / 230) // avg reading speed ~230 wpm

  return (
    <div className="flex flex-col gap-5">
      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span>{wc} words</span>
          <span className="text-slate-700">·</span>
          <span>~{read} min read</span>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="btn-secondary text-xs py-1.5 px-3 gap-1.5"
          >
            {copied ? (
              <>
                <Check size={13} className="text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy size={13} />
                Copy
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="btn-secondary text-xs py-1.5 px-3 gap-1.5"
          >
            <Download size={13} />
            Download TXT
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="btn-secondary text-xs py-1.5 px-3 gap-1.5"
          >
            <Printer size={13} />
            Print
          </button>
        </div>
      </div>

      {/* Letter body */}
      <div className="rounded-xl bg-white/5 border border-slate-800 p-6 sm:p-8">
        <div className="prose prose-invert prose-sm max-w-none">
          {text.split('\n\n').map((paragraph, i) => (
            <p key={i} className="text-slate-300 leading-relaxed mb-4 last:mb-0">
              {paragraph.split('\n').map((line, j) => (
                <span key={j}>
                  {line}
                  {j < paragraph.split('\n').length - 1 && <br />}
                </span>
              ))}
            </p>
          ))}
        </div>
      </div>
    </div>
  )
}
