import { useState } from 'react'
import { getScoreColor, getScoreLabel } from '../services/data.js'

export default function BusinessCard({ business, isSelected, onClick }) {
  const [hovered, setHovered] = useState(false)
  const hasWebsite = !!business.website
  const hasIG = !!business.instagram
  const scoreColor = getScoreColor(business.score)

  const card = {
    padding: '16px',
    background: isSelected ? 'var(--accent-soft)' : hovered ? 'var(--bg-card-hover)' : 'var(--bg-card)',
    border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    transition: 'all 0.18s',
    marginBottom: '8px',
  }

  return (
    <div
      style={card}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)', marginBottom: '2px' }}>
            {business.name}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            {business.type} · {business.area}
          </div>
        </div>
        <div style={{
          fontSize: '11px', fontWeight: 600, padding: '3px 8px',
          borderRadius: '100px', background: `${scoreColor}18`,
          color: scoreColor, border: `1px solid ${scoreColor}40`,
          whiteSpace: 'nowrap', flexShrink: 0, marginLeft: '8px',
        }}>
          {business.score}% opp
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
        <span style={tagStyle(!hasWebsite ? 'red' : 'green')}>
          {hasWebsite ? '✓ Website' : '✗ No Website'}
        </span>
        <span style={tagStyle(!hasIG ? 'red' : 'green')}>
          {hasIG ? '✓ Instagram' : '✗ No Instagram'}
        </span>
        <span style={tagStyle('neutral')}>
          ⭐ {business.rating} ({business.reviews})
        </span>
      </div>
    </div>
  )
}

function tagStyle(type) {
  const map = {
    red: { background: 'var(--red-soft)', color: 'var(--red)', border: '1px solid var(--red)' },
    green: { background: 'var(--green-soft)', color: 'var(--green)', border: '1px solid var(--green)' },
    neutral: { background: 'var(--bg-secondary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' },
  }
  return {
    fontSize: '11px', fontWeight: 500,
    padding: '2px 7px', borderRadius: '4px',
    ...map[type],
  }
}
