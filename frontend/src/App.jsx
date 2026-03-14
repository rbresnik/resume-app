import React, { useEffect, useState } from 'react'
import Toolbar from './components/Toolbar'
import ResumePane from './components/ResumePane'
import StatusBar from './components/StatusBar'
import { getBaseResume, parseJob, generateResume, exportPDF, exportCoverLetter, atsScore, getResumeHistory, generateCoverLetter } from './api'
import './resume.css'

export default function App() {
  const [baseResume, setBaseResume] = useState('')
  const [generatedResumeHtml, setGeneratedResumeHtml] = useState('')
  const [generatedResumeText, setGeneratedResumeText] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [resumeType, setResumeType] = useState('general')
  const [parsed, setParsed] = useState(null)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [ats, setAts] = useState(null)
  const [history, setHistory] = useState([])
  const [coverLetter, setCoverLetter] = useState('')

  useEffect(() => {
    reloadBaseResume()
    loadHistory()
  }, [])

  const loadHistory = () => {
    getResumeHistory()
      .then(setHistory)
      .catch(() => {})
  }

  const reloadBaseResume = () => {
    getBaseResume()
      .then((data) => {
        console.log('Base Resume Loaded:', data.preview)
        setBaseResume(data.resume)
      })
      .catch((err) => setError(err.message))
  }

  const handleGenerate = async () => {
    setError('')
    setAts(null)
    setGeneratedResumeHtml('')
    setGeneratedResumeText('')
    setCoverLetter('')
    if (!jobTitle.trim()) {
      setError('Job title is required')
      return
    }
    if (!baseResume.trim()) {
      setError('Base resume not loaded. Click Reload and try again.')
      return
    }

    setLoading(true)
    setStatus('Parsing job description…')

    let parsedJob
    try {
      parsedJob = await parseJob({ job_title: jobTitle, job_description: jobDescription })
      setParsed(parsedJob)
    } catch (err) {
      setError(err.message)
      setLoading(false)
      setStatus('')
      return
    }

    setStatus('Generating tailored resume…')

    try {
      const data = await generateResume({
        job_title: jobTitle,
        job_description: jobDescription,
        base_resume: baseResume,
      })
      setGeneratedResumeHtml(data.resume || '')
      const plain = (data.resume || '').replace(/<[^>]+>/g, ' ')
      setGeneratedResumeText(plain || baseResume)
      setStatus('Generation complete')
      setLoading(false)
      await Promise.all([
        runATS(data.text || baseResume),
        buildCoverLetter(data.text || baseResume)
      ])
      loadHistory()
    } catch (err) {
      setError(err.message)
      setStatus('')
      setLoading(false)
    }
  }

  const runATS = async (resumeInput) => {
    const resumeForScore = (resumeInput || generatedResumeText || baseResume).trim() ? (resumeInput || generatedResumeText || baseResume) : baseResume
    if (!jobDescription.trim()) {
      setError('Paste a job description to calculate ATS score')
      return
    }
    if (!resumeForScore.trim()) {
      setError('Need resume text for ATS scoring')
      return
    }
    setStatus('Scoring ATS…')
    try {
      const data = await atsScore({
        resume: resumeForScore,
        job_description: jobDescription,
      })
      setAts(data)
      setStatus(`ATS score: ${data.score}%`)
    } catch (err) {
      setError(err.message)
      setStatus('')
    }
  }

  const buildCoverLetter = async (resumeInput) => {
    const resumeForLetter = (resumeInput || generatedResumeText || baseResume).trim() ? (resumeInput || generatedResumeText || baseResume) : baseResume
    if (!resumeForLetter.trim() || !jobTitle.trim()) return
    setStatus('Generating cover letter…')
    try {
      const data = await generateCoverLetter({
        job_title: jobTitle,
        job_description: jobDescription,
        resume: resumeForLetter,
      })
      setCoverLetter(data.cover_letter || '')
      setStatus('Cover letter ready')
    } catch (err) {
      setError(err.message)
      setStatus('')
    }
  }

  const handleClear = () => {
    setGeneratedResumeHtml('')
    setGeneratedResumeText('')
    setParsed(null)
    setAts(null)
    setCoverLetter('')
    setStatus('Cleared')
    setError('')
  }

  const handleExport = async () => {
    try {
      const resumeEl = document.getElementById('generatedResume')
      const hasContent = resumeEl && resumeEl.innerText.trim().length > 0
      if (!hasContent) {
        setError('No generated resume to export')
        return
      }
      await exportPDF()
      setStatus('PDF downloaded')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleExportCoverLetter = async () => {
    try {
      if (!coverLetter.trim()) {
        setError('No cover letter to export')
        return
      }
      await exportCoverLetter(coverLetter)
      setStatus('Cover letter PDF downloaded')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleCopyCoverLetter = () => {
    if (!coverLetter.trim()) {
      setError('No cover letter to copy')
      return
    }
    navigator.clipboard.writeText(coverLetter)
    setStatus('Cover letter copied')
  }

  const handleCopy = () => {
    const textToCopy = generatedResumeText || baseResume
    navigator.clipboard.writeText(textToCopy)
    setStatus('Copied to clipboard')
  }

  return (
    <div className="app-shell">
      <h1>Resume Tailor</h1>
      <Toolbar
        jobTitle={jobTitle}
        setJobTitle={setJobTitle}
        jobDescription={jobDescription}
        setJobDescription={setJobDescription}
        resumeType={resumeType}
        setResumeType={setResumeType}
        onGenerate={handleGenerate}
        onAtsScore={runATS}
        onReload={reloadBaseResume}
        onExport={handleExport}
        onClear={handleClear}
        onCopy={handleCopy}
        loading={loading}
      />

      {ats && (
        <div className="pane" style={{ marginTop: 12 }}>
          <header><span>ATS Match</span><small>{ats.score}%</small></header>
          <div style={{ fontSize: 14, color: '#1f2933', lineHeight: 1.6 }}>
            <div><strong>Matched:</strong> {ats.matched.join(', ') || 'None'}</div>
            <div><strong>Missing:</strong> {ats.missing.join(', ') || 'None'}</div>
          </div>
        </div>
      )}

      <div className="main-layout">
        <ResumePane title="Base Resume" resumeText={baseResume} />
        <ResumePane
          title="Generated Resume"
          resumeText={generatedResumeHtml}
          isHtml
          id="generatedResume"
        />
      </div>

      {coverLetter && (
        <div className="pane" style={{ marginTop: 12 }}>
          <header>
            <span>Cover Letter</span>
            <div className="coverLetterActions">
              <button type="button" className="btn-secondary" onClick={handleCopyCoverLetter}>Copy</button>
              <button type="button" className="btn-primary" onClick={handleExportCoverLetter}>Export PDF</button>
            </div>
          </header>
          <div className="coverLetterText">{coverLetter}</div>
        </div>
      )}

      <StatusBar status={status} parsed={parsed} loading={loading} error={error} />

      {history.length > 0 && (
        <div className="pane" style={{ marginTop: 12 }}>
          <header><span>History</span><small>{history.length} entries</small></header>
          <div style={{ maxHeight: 220, overflowY: 'auto', fontSize: 14 }}>
            {history.slice().reverse().map((h, idx) => (
              <div key={idx} style={{ marginBottom: 12 }}>
                <div><strong>{h.job_title}</strong> <small>{new Date(h.date).toLocaleString()}</small></div>
                <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{h.resume.slice(0, 400)}{h.resume.length > 400 ? '…' : ''}</pre>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
