import { useState, useRef, useCallback } from 'react'
import { Upload, FileText, X, Loader2, Sparkles, AlertCircle } from 'lucide-react'
import clsx from 'clsx'
import { useUploadResume, useTextResume, useOptimize } from '../hooks/useOptimize'
import toast from 'react-hot-toast'

const ACCEPTED_TYPES = {
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
}
const MAX_FILE_SIZE_MB = 10

// ── File drop zone ─────────────────────────────────────────────────────────────
function FileDropZone({ file, onFile, onRemove }) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)

  const processFile = useCallback((f) => {
    if (!ACCEPTED_TYPES[f.type]) { toast.error('Only PDF and DOCX files are supported.'); return }
    if (f.size > MAX_FILE_SIZE_MB * 1024 * 1024) { toast.error(`File must be under ${MAX_FILE_SIZE_MB} MB.`); return }
    onFile(f)
  }, [onFile])

  const handleDrop = (e) => { e.preventDefault(); setDragging(false); const d = e.dataTransfer.files[0]; if (d) processFile(d) }
  const handleChange = (e) => { const c = e.target.files[0]; if (c) processFile(c) }

  if (file) {
    return (
      <div className="flex items-center gap-3 px-4 py-3 rounded"
        style={{ background: '#fff8e8', border: '1px solid #d4b870', borderBottom: '2px solid #b89040' }}>
        <FileText size={20} style={{ color: '#8a6020' }} className="shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate" style={{ color: '#3a2c10' }}>{file.name}</p>
          <p className="text-xs mt-0.5" style={{ color: '#8a7a50' }}>{(file.size / 1024).toFixed(0)} KB</p>
        </div>
        <button type="button" onClick={onRemove}
          className="transition-colors" style={{ color: '#a09060' }}
          aria-label="Remove file">
          <X size={18} />
        </button>
      </div>
    )
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className="flex flex-col items-center gap-3 px-6 py-10 rounded cursor-pointer transition-all duration-150"
      style={{
        background: dragging ? '#fffae0' : '#fef9ec',
        border: dragging ? '2px dashed #c8a010' : '2px dashed #c4b070',
        boxShadow: dragging ? 'inset 0 0 12px rgba(200,160,16,0.1)' : 'inset 0 2px 4px rgba(0,0,0,0.04)',
      }}
      aria-label="Upload resume file"
    >
      <div className="text-4xl">{dragging ? '📂' : '📁'}</div>
      <div className="text-center">
        <p className="text-sm font-medium" style={{ color: '#4a3820' }}>
          {dragging ? 'Drop your paper here!' : 'Drag & drop or click to upload'}
        </p>
        <p className="text-xs mt-1" style={{ color: '#8a7a50' }}>
          PDF or DOCX · Max {MAX_FILE_SIZE_MB} MB
        </p>
      </div>
      <input ref={inputRef} type="file" accept=".pdf,.docx" onChange={handleChange} className="sr-only" tabIndex={-1} />
    </div>
  )
}

// ── Main form ──────────────────────────────────────────────────────────────────
export default function UploadForm({ onResult, onOutOfCredits, creditsRemaining }) {
  const [inputTab, setInputTab] = useState('upload')
  const [file, setFile] = useState(null)
  const [resumeText, setResumeText] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [errors, setErrors] = useState({})

  const uploadMutation = useUploadResume()
  const textMutation = useTextResume()
  const optimizeMutation = useOptimize()

  const isLoading = uploadMutation.isPending || textMutation.isPending || optimizeMutation.isPending

  const hasResume = inputTab === 'upload' ? Boolean(file) : resumeText.trim().length >= 50
  const hasJob = jobDescription.trim().length >= 50

  const validate = () => {
    const errs = {}
    if (!hasResume && !hasJob) {
      errs.general = 'Please provide at least a resume or a job description.'
    }
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    if (creditsRemaining <= 0) { onOutOfCredits?.(); return }
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    try {
      let resumeId = null
      if (hasResume) {
        let resumeData
        if (inputTab === 'upload') { resumeData = await uploadMutation.mutateAsync(file) }
        else { resumeData = await textMutation.mutateAsync(resumeText) }
        resumeId = resumeData.resume_id
      }
      const result = await optimizeMutation.mutateAsync({
        resumeId,
        jobDescription: hasJob ? jobDescription : null,
      })
      onResult?.(result)
      toast.success('✅ Optimization complete!')
    } catch {
      // handled in mutation callbacks
    }
  }

  const stepLabel = isLoading
    ? (uploadMutation.isPending || textMutation.isPending ? 'Reading your resume…' : '🤖 AI is grading…')
    : null

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">

      {/* Input method tabs — sticky note style */}
      <div>
        <div className="flex gap-1 mb-4">
          {[
            { id: 'upload', label: '📁 Upload PDF (optional)' },
            { id: 'text',   label: '✏️ Paste Text (optional)' },
          ].map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => { setInputTab(id); setErrors({}) }}
              className="px-5 py-2 rounded-t font-chalk text-sm font-semibold transition-all duration-150"
              style={{
                backgroundColor: inputTab === id ? '#f5d94e' : 'rgba(0,0,0,0.06)',
                color: inputTab === id ? '#1a2e10' : '#6a5a30',
                boxShadow: inputTab === id ? '0 2px 0 #b8a020' : 'none',
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {inputTab === 'upload' ? (
          <FileDropZone file={file} onFile={setFile} onRemove={() => setFile(null)} />
        ) : (
          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your resume text here…"
            rows={8}
            className="chalk-input resize-y scrollbar-thin font-mono text-xs leading-relaxed"
          />
        )}

        {errors.resume && (
          <p className="mt-2 flex items-center gap-1.5 text-sm" style={{ color: '#c0392b' }}>
            <AlertCircle size={14} className="shrink-0" />
            {errors.resume}
          </p>
        )}
      </div>

      {/* General error */}
      {errors.general && (
        <p className="flex items-center gap-1.5 text-sm -mt-1" style={{ color: '#c0392b' }}>
          <AlertCircle size={14} className="shrink-0" />{errors.general}
        </p>
      )}

      {/* Job description */}
      <div>
        <label className="paper-label" htmlFor="job-desc">
          Job Description <span style={{ color: '#8a7a50', fontWeight: 400, fontSize: '12px' }}>(optional)</span>
        </label>
        <textarea
          id="job-desc"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the full job description here…"
          rows={8}
          className="chalk-input resize-y scrollbar-thin text-sm leading-relaxed"
        />
        <div className="flex items-center justify-between mt-1">
          {errors.jobDescription ? (
            <p className="flex items-center gap-1.5 text-sm" style={{ color: '#c0392b' }}>
              <AlertCircle size={14} className="shrink-0" />
              {errors.jobDescription}
            </p>
          ) : (
            <span className="text-xs" style={{ color: '#8a7a50', fontStyle: 'italic' }}>
              The more detail, the better the grade.
            </span>
          )}
          <span className="text-xs shrink-0" style={{ color: '#b0a080' }}>
            {jobDescription.length} chars
          </span>
        </div>
      </div>

      {/* Loading status */}
      {stepLabel && (
        <div className="flex items-center gap-2 text-sm px-4 py-3 rounded"
          style={{ background: '#fffae0', border: '1px dashed #c8a010', color: '#6a4a10' }}>
          <Loader2 size={16} className="animate-spin shrink-0" style={{ color: '#c8a010' }} />
          {stepLabel}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading || creditsRemaining <= 0}
        className="btn-chalk w-full py-3.5 text-lg justify-center mt-1"
      >
        {isLoading ? (
          <><Loader2 size={18} className="animate-spin" />Grading…</>
        ) : (
          <><Sparkles size={18} />Optimize Resume</>
        )}
      </button>

      {creditsRemaining <= 0 && !isLoading && (
        <p className="text-center text-sm" style={{ color: '#b07040', fontStyle: 'italic' }}>
          No credits remaining.{' '}
          <button type="button" onClick={onOutOfCredits}
            className="underline underline-offset-2 font-medium" style={{ color: '#8a4a10' }}>
            Get more credits
          </button>
        </p>
      )}
    </form>
  )
}
