import React from 'react'

export default function StatusBar({ status, parsed, loading, error }) {
  return (
    <div className="status-bar">
      <div className="meta">
        <strong>Status:</strong>
        <span>{loading ? 'Working…' : status || 'Idle'}</span>
        {parsed?.summary && <span><strong>Role:</strong> {parsed.summary}</span>}
        {parsed?.keywords?.length ? (
          <span><strong>Keywords:</strong> {parsed.keywords.slice(0, 6).join(', ')}</span>
        ) : null}
      </div>
      {error && <span className="error">{error}</span>}
    </div>
  )
}
