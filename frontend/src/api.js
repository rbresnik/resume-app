const headers = { 'Content-Type': 'application/json' }

// Choose an API base URL that works in dev (proxy), preview, or static hosting.
function inferApiBase() {
  const envBase = import.meta.env.VITE_API_BASE_URL
  if (envBase) return envBase.replace(/\/$/, '')

  // Dev server with Vite proxy: same origin is fine.
  if (import.meta.env.DEV) return ''

  // Common preview/static case: frontend on 4173/4174, backend on 5000.
  if (typeof window !== 'undefined') {
    const { protocol, hostname } = window.location
    const isFile = protocol === 'file:'
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === ''
    if (isFile || isLocalhost) {
      return 'http://localhost:5000'
    }
  }

  // Fallback to same-origin (works if backend and frontend are hosted together).
  return ''
}

const API_BASE = inferApiBase()
const withBase = (path) => `${API_BASE}${path}`

export async function getBaseResume() {
  const res = await fetch(withBase('/api/base_resume'))
  if (!res.ok) throw new Error('Failed to load base resume')
  const data = await res.json()
  return data
}

export async function parseJob(payload) {
  const res = await fetch(withBase('/api/parse_job'), {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Parse failed')
  return data
}

export async function generateResume(payload) {
  const res = await fetch(withBase('/api/generate_resume'), {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Resume generation failed')
  return data
}

export async function exportPDF() {
  const resumeElement = document.getElementById('generatedResume')

  if (!resumeElement) {
    throw new Error('Generated resume element not found')
  }

  const cssText = Array.from(document.styleSheets)
    .map((sheet) => {
      try {
        return Array.from(sheet.cssRules || [])
          .map((rule) => rule.cssText)
          .join('')
      } catch (err) {
        return ''
      }
    })
    .join('')

  const html = `
    <html>
      <head>
        <meta charset="utf-8" />
        <style>${cssText}</style>
      </head>
      <body>
        ${resumeElement.outerHTML}
      </body>
    </html>
  `

  const response = await fetch(withBase('/api/export_pdf'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ html }),
  })

  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.error || 'PDF export failed')
  }

  const blob = await response.blob()
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'resume.pdf'
  a.click()
  window.URL.revokeObjectURL(url)
}

export async function exportCoverLetter(coverLetter) {
  if (!coverLetter || !coverLetter.trim()) throw new Error('No cover letter to export')

  const cssText = Array.from(document.styleSheets)
    .map((sheet) => {
      try {
        return Array.from(sheet.cssRules || [])
          .map((rule) => rule.cssText)
          .join('')
      } catch (err) {
        return ''
      }
    })
    .join('')

  const escapeHtml = (str) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')

  const htmlBody = `<div class="resumeContainer"><div class="coverLetterSection"><h2>Cover Letter</h2><div class="coverLetterText">${escapeHtml(
    coverLetter
  ).replace(/\n/g, '<br/>')}</div></div></div>`

  const html = `
    <html>
      <head>
        <meta charset="utf-8" />
        <style>${cssText}</style>
      </head>
      <body>
        ${htmlBody}
      </body>
    </html>
  `

  const response = await fetch(withBase('/api/export_pdf'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ html }),
  })

  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new Error(data.error || 'Cover letter PDF export failed')
  }

  const blob = await response.blob()
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'cover-letter.pdf'
  a.click()
  window.URL.revokeObjectURL(url)
}

export async function atsScore(payload) {
  const res = await fetch(withBase('/api/ats_score'), {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'ATS scoring failed')
  return data
}

export async function getResumeHistory() {
  const res = await fetch(withBase('/api/resume_history'))
  if (!res.ok) throw new Error('Failed to load history')
  return res.json()
}

export async function generateCoverLetter(payload) {
  const res = await fetch(withBase('/api/cover_letter'), {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Cover letter generation failed')
  return data
}
