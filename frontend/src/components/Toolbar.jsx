import React from 'react'

const OPTIONS = [
  { value: 'general', label: 'General Tech' },
  { value: 'wordpress', label: 'WordPress Developer' },
  { value: 'manager', label: 'Tech Manager' },
  { value: 'lead', label: 'Engineering Lead' },
  { value: 'freelance', label: 'Freelance Developer' },
]

export default function Toolbar({
  jobTitle,
  setJobTitle,
  jobDescription,
  setJobDescription,
  resumeType,
  setResumeType,
  onGenerate,
  onAtsScore,
  onReload,
  onExport,
  onClear,
  onCopy,
  loading,
}) {
  return (
    <div className="toolbar">
      <input
        value={jobTitle}
        onChange={(e) => setJobTitle(e.target.value)}
        placeholder="Job title (required)"
        aria-label="Job title"
      />
      <textarea
        value={jobDescription}
        onChange={(e) => setJobDescription(e.target.value)}
        placeholder="Job description (optional)"
        aria-label="Job description"
      />
      <select value={resumeType} onChange={(e) => setResumeType(e.target.value)} aria-label="Resume type">
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <button onClick={onGenerate} disabled={loading}>
        {loading ? 'Generating…' : 'Generate Resume'}
      </button>
      <button className="secondary" onClick={onAtsScore} disabled={loading}>
        ATS Score
      </button>
      <button className="secondary" onClick={onReload} disabled={loading}>
        Reload Base Resume
      </button>
      <button className="secondary" onClick={onExport} disabled={loading}>
        Download PDF
      </button>
      <button className="secondary" onClick={onClear} disabled={loading}>
        Clear
      </button>
      <button className="secondary" onClick={onCopy} disabled={loading}>
        Copy
      </button>
    </div>
  )
}
