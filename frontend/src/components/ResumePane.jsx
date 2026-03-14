import React from 'react'

function formatResume(text = '') {
  const lines = text.split(/\r?\n/)
  const skipLabelBold = [/^Technical:/i, /^Web \& Design:/i, /^SEO \& Marketing:/i, /^Additional:/i, /^Design \& Creative:/i, /^Web \& Marketing:/i]
  const noBoldLine = [/^Technical:/i, /^Design \& Creative:/i, /^Web \& Marketing:/i, /^Additional:/i, /^Marketing \& SEO:/i]

  let inCoreSkills = false

  const html = lines
    .map((line, idx) => {
      const trimmed = line.trim()

      const isCoreSkillsHeading = /^CORE SKILLS$/i.test(trimmed)
      if (isCoreSkillsHeading) inCoreSkills = true
      if (inCoreSkills && trimmed === '') inCoreSkills = false

      if (!trimmed) return '<div class="spacer"></div>'
      if (trimmed.startsWith('-') || trimmed.startsWith('•')) {
        const content = trimmed.replace(/^[-•]\s*/, '')
        return `<div class="bullet">• ${escapeHtml(content)}</div>`
      }
      const headingPattern = /^[A-Za-z][A-Za-z\s&-]+$/
      const maybeHeading = trimmed.length <= 40 && (trimmed === trimmed.toUpperCase() || headingPattern.test(trimmed))
      let safe = escapeHtml(trimmed)

      // Special rule: first line with name -> bold name only
      if (idx === 0 && /^Robert Bresnik/i.test(trimmed)) {
        safe = safe.replace(/^Robert Bresnik/, '<strong class="name-strong">Robert Bresnik</strong>')
      }

      const shouldSkipLabelBold = skipLabelBold.some((re) => re.test(trimmed))
      if (!shouldSkipLabelBold && !inCoreSkills) {
        safe = safe.replace(/\b([A-Za-z&/][A-Za-z0-9&/ ]{1,60}?):/g, '<strong>$1:</strong>')
      }

      // Optional: skip any additional bolding on specified lines
      const isNoBoldLine = noBoldLine.some((re) => re.test(trimmed)) || inCoreSkills

      if (!isNoBoldLine) {
        // force bold "Key Achievements"
        safe = safe.replace(/\bKey Achievements\b/gi, '<strong>Key Achievements</strong>')
        // force bold specific companies
        safe = safe.replace(/\bACE UNIFORMS\b/gi, '<strong>ACE UNIFORMS</strong>')
        safe = safe.replace(/\bMOBILE PC TECHS\b/gi, '<strong>MOBILE PC TECHS</strong>')
        // bold business names between dots: "· Company ·"
        safe = safe.replace(/·\s*([^·]+?)\s*·/g, '· <strong>$1</strong> ·')
        // bold company/name patterns (Inc, LLC, Ltd, Corp, Corporation)
        safe = safe.replace(
          /\b([A-Z0-9][A-Z0-9&., ]{1,80}?(?:,?\s?(?:INC\.?|LLC|LTD\.?|CORP\.?|CORPORATION)))\b/gi,
          '<strong>$1</strong>'
        )
      }

      if (maybeHeading) {
        const upper = safe.toUpperCase()
        return `<div class="heading"><strong>${upper}</strong></div>`
      }
      return `<div class="line">${safe}</div>`
    })
    .join('')
  return { __html: html }
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export default function ResumePane({ title, resumeText, id, isHtml }) {
  return (
    <div className="pane">
      <header>
        <span>{title}</span>
      </header>
      <div id={id} className="resumeDisplay resumeContainer">
        {isHtml ? (
          <div className="resumeSection" dangerouslySetInnerHTML={{ __html: resumeText }} />
        ) : (
          <div className="resumeSection" dangerouslySetInnerHTML={formatResume(resumeText)} />
        )}
      </div>
    </div>
  )
}
