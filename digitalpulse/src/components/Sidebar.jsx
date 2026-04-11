import { useState } from 'react'
import { generateOutreachMessage, generateContract } from '../services/claude.js'
import { getScoreColor, getScoreLabel } from '../services/data.js'

export default function Sidebar({ business, profile, onClose }) {
  const [tab, setTab] = useState('outreach') // outreach | contract | escrow
  const [message, setMessage] = useState('')
  const [contract, setContract] = useState('')
  const [loadingMsg, setLoadingMsg] = useState(false)
  const [loadingContract, setLoadingContract] = useState(false)
  const [copied, setCopied] = useState(false)
  const [contractAmount, setContractAmount] = useState('15000')
  const [contractType, setContractType] = useState('Website Development')
  const [escrowAmount, setEscrowAmount] = useState('15000')
  const [escrowNote, setEscrowNote] = useState('')

  const tone = profile?.tone || 'Friendly & Conversational'
  const userName = profile?.userName || 'Developer'

  const handleGenerateMessage = async () => {
    setLoadingMsg(true)
    setMessage('')
    const msg = await generateOutreachMessage({ business, tone, freelancerName: userName })
    setMessage(msg)
    setLoadingMsg(false)
  }

  const handleGenerateContract = async () => {
    setLoadingContract(true)
    setContract('')
    const c = await generateContract({
      business,
      freelancerName: userName,
      projectType: contractType,
      amount: contractAmount,
    })
    setContract(c)
    setLoadingContract(false)
  }

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleWhatsApp = () => {
    if (!message) return
    
    let phone = ''
    if (business.phone) {
      phone = business.phone.replace(/\D/g, '')
      if (phone.startsWith('0')) phone = phone.substring(1)
      // Ensure Indian country code format (91) is present
      if (phone.length === 10) phone = '91' + phone
    }
    
    const encoded = encodeURIComponent(message)
    window.open(`https://wa.me/${phone}?text=${encoded}`, '_blank')
  }

  const scoreColor = getScoreColor(business.score)
  const hasWebsite = !!business.website
  const hasIG = !!business.instagram

  return (
    <div style={s.root} className="slide-right">
      {/* Header */}
      <div style={s.header}>
        <div>
          <div style={s.bizName}>{business.name}</div>
          <div style={s.bizMeta}>{business.type} · {business.area}</div>
        </div>
        <button style={s.closeBtn} onClick={onClose}>✕</button>
      </div>

      {/* Score bar */}
      <div style={s.scoreBar}>
        <div style={s.scoreLeft}>
          <div style={{ fontSize: '28px', fontWeight: 700, color: scoreColor, fontFamily: 'var(--font-display)' }}>
            {business.score}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>Opportunity Score</div>
        </div>
        <div style={s.scoreRight}>
          <div style={{ ...s.scoreBadge, background: `${scoreColor}18`, color: scoreColor, border: `1px solid ${scoreColor}40` }}>
            {getScoreLabel(business.score)}
          </div>
          <div style={s.ratingRow}>
            ⭐ {business.rating} · {business.reviews} reviews
          </div>
        </div>
      </div>

      {/* Digital presence */}
      <div style={s.presenceRow}>
        <PresenceTag label="Website" has={hasWebsite} value={business.website} />
        <PresenceTag label="Instagram" has={hasIG} value={business.instagram} />
        <PresenceTag label="Phone" has={true} value={business.phone} />
      </div>

      {/* Tabs */}
      <div style={s.tabRow}>
        {[
          { id: 'outreach', label: '💬 Outreach' },
          { id: 'contract', label: '📋 Contract' },
          { id: 'escrow', label: '🔒 Escrow' },
        ].map(t => (
          <button
            key={t.id}
            style={{ ...s.tab, ...(tab === t.id ? s.tabActive : {}) }}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={s.tabContent}>

        {tab === 'outreach' && (
          <div>
            <div style={s.toneChip}>
              Tone: <strong>{tone}</strong>
            </div>
            <button style={s.generateBtn} onClick={handleGenerateMessage} disabled={loadingMsg}>
              {loadingMsg ? <><Spinner /> Generating...</> : '✦ Generate AI Message'}
            </button>

            {message && (
              <div style={s.messageBox}>
                <div style={s.messageText}>{message}</div>
                <div style={s.messageActions}>
                  <button style={s.copyBtn} onClick={() => handleCopy(message)}>
                    {copied ? '✓ Copied!' : '📋 Copy'}
                  </button>
                  <button style={s.waBtn} onClick={handleWhatsApp}>
                    💬 Open WhatsApp
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'contract' && (
          <div>
            <div style={s.contractFields}>
              <div style={s.field}>
                <label style={s.label}>Project Type</label>
                <input
                  style={s.input}
                  value={contractType}
                  onChange={e => setContractType(e.target.value)}
                  placeholder="Website Development"
                />
              </div>
              <div style={s.field}>
                <label style={s.label}>Project Amount (₹)</label>
                <input
                  style={s.input}
                  type="number"
                  value={contractAmount}
                  onChange={e => setContractAmount(e.target.value)}
                  placeholder="15000"
                />
              </div>
            </div>
            <button style={s.generateBtn} onClick={handleGenerateContract} disabled={loadingContract}>
              {loadingContract ? <><Spinner /> Generating...</> : '📋 Generate Contract'}
            </button>
            {contract && (
              <div style={s.contractBox}>
                <pre style={s.contractText}>{contract}</pre>
                <button style={s.copyBtn} onClick={() => handleCopy(contract)}>
                  {copied ? '✓ Copied!' : '📋 Copy Contract'}
                </button>
              </div>
            )}
          </div>
        )}

        {tab === 'escrow' && (
          <div>
            <div style={s.escrowInfo}>
              <div style={s.escrowIcon}>🔒</div>
              <h4 style={s.escrowTitle}>Payment Protection</h4>
              <p style={s.escrowDesc}>
                Client locks payment before you start work. Funds release automatically on delivery. No more getting ghosted.
              </p>
            </div>
            <div style={s.field}>
              <label style={s.label}>Project Amount (₹)</label>
              <input
                style={s.input}
                type="number"
                value={escrowAmount}
                onChange={e => setEscrowAmount(e.target.value)}
              />
            </div>
            <div style={s.field}>
              <label style={s.label}>Project Description</label>
              <textarea
                style={{ ...s.input, height: '72px', resize: 'vertical' }}
                value={escrowNote}
                onChange={e => setEscrowNote(e.target.value)}
                placeholder="Website design and development for..."
              />
            </div>
            <div style={s.escrowBreakdown}>
              <div style={s.escrowRow}><span>Client pays upfront</span><strong>₹{Math.floor(Number(escrowAmount) / 2).toLocaleString()}</strong></div>
              <div style={s.escrowRow}><span>On delivery</span><strong>₹{Math.ceil(Number(escrowAmount) / 2).toLocaleString()}</strong></div>
              <div style={s.escrowRow}><span>Platform fee (2%)</span><strong style={{ color: 'var(--text-muted)' }}>₹{Math.floor(Number(escrowAmount) * 0.02).toLocaleString()}</strong></div>
              <div style={{ ...s.escrowRow, borderTop: '1px solid var(--border)', paddingTop: '8px', marginTop: '4px' }}>
                <span style={{ fontWeight: 600 }}>You receive</span>
                <strong style={{ color: 'var(--green)' }}>₹{Math.floor(Number(escrowAmount) * 0.98).toLocaleString()}</strong>
              </div>
            </div>
            <button style={{ ...s.generateBtn, background: 'var(--green)' }}>
              🔒 Create Escrow Request
            </button>
            <div style={s.escrowNote}>This will send a payment link to {business.name}.</div>
          </div>
        )}

      </div>
    </div>
  )
}

function PresenceTag({ label, has, value }) {
  return (
    <div style={{
      flex: 1, padding: '10px 12px',
      background: has ? 'var(--green-soft)' : 'var(--red-soft)',
      border: `1px solid ${has ? 'var(--green)' : 'var(--red)'}`,
      borderRadius: 'var(--radius-sm)',
    }}>
      <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '2px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
      <div style={{ fontSize: '12px', fontWeight: 600, color: has ? 'var(--green)' : 'var(--red)' }}>
        {has ? (value || '✓ Yes') : '✗ Missing'}
      </div>
    </div>
  )
}

function Spinner() {
  return <span style={{
    width: '12px', height: '12px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff', borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
    display: 'inline-block', marginRight: '6px',
  }} />
}

const s = {
  root: {
    height: '100%', overflowY: 'auto',
    background: 'var(--bg-card)',
    borderLeft: '1px solid var(--border)',
    display: 'flex', flexDirection: 'column',
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    padding: '20px 20px 16px', borderBottom: '1px solid var(--border)',
    position: 'sticky', top: 0, background: 'var(--bg-card)', zIndex: 5,
  },
  bizName: { fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 500, marginBottom: '2px' },
  bizMeta: { fontSize: '12px', color: 'var(--text-muted)' },
  closeBtn: {
    background: 'none', color: 'var(--text-muted)',
    fontSize: '16px', padding: '4px 8px',
    borderRadius: 'var(--radius-sm)',
    flexShrink: 0,
  },
  scoreBar: {
    display: 'flex', alignItems: 'center', gap: '16px',
    padding: '16px 20px', borderBottom: '1px solid var(--border)',
    background: 'var(--bg-secondary)',
  },
  scoreLeft: { textAlign: 'center', minWidth: '52px' },
  scoreRight: { flex: 1 },
  scoreBadge: {
    display: 'inline-block', fontSize: '11px', fontWeight: 600,
    padding: '3px 10px', borderRadius: '100px', marginBottom: '6px',
  },
  ratingRow: { fontSize: '13px', color: 'var(--text-secondary)' },
  presenceRow: {
    display: 'flex', gap: '8px',
    padding: '12px 16px', borderBottom: '1px solid var(--border)',
  },
  tabRow: {
    display: 'flex', gap: '2px', padding: '12px 16px 0',
    borderBottom: '1px solid var(--border)',
  },
  tab: {
    flex: 1, padding: '8px 4px', fontSize: '12px', fontWeight: 500,
    background: 'none', color: 'var(--text-muted)',
    borderBottom: '2px solid transparent',
    transition: 'all 0.18s', borderRadius: '0',
  },
  tabActive: {
    color: 'var(--accent-text)',
    borderBottom: '2px solid var(--accent)',
  },
  tabContent: { padding: '16px', flex: 1 },
  toneChip: {
    fontSize: '12px', color: 'var(--text-muted)',
    marginBottom: '12px',
  },
  generateBtn: {
    width: '100%', padding: '11px',
    background: 'var(--accent)', color: '#fff',
    fontWeight: 600, fontSize: '13px',
    borderRadius: 'var(--radius-sm)', marginBottom: '14px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: '6px', transition: 'background 0.2s',
  },
  messageBox: {
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
  },
  messageText: {
    padding: '14px 16px', fontSize: '14px', lineHeight: 1.65,
    color: 'var(--text-primary)', whiteSpace: 'pre-wrap',
  },
  messageActions: {
    display: 'flex', gap: '8px', padding: '10px 14px',
    borderTop: '1px solid var(--border)',
  },
  copyBtn: {
    flex: 1, padding: '8px', fontSize: '12px', fontWeight: 500,
    background: 'var(--bg-tertiary)', color: 'var(--text-secondary)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
  },
  waBtn: {
    flex: 2, padding: '8px', fontSize: '12px', fontWeight: 600,
    background: '#25D366', color: '#fff',
    borderRadius: 'var(--radius-sm)',
  },
  contractFields: { marginBottom: '12px' },
  contractBox: {
    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)', padding: '14px', marginTop: '8px',
  },
  contractText: {
    fontSize: '12px', lineHeight: 1.6, color: 'var(--text-secondary)',
    whiteSpace: 'pre-wrap', fontFamily: 'var(--font-body)',
    marginBottom: '12px',
  },
  field: { marginBottom: '12px' },
  label: { display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', letterSpacing: '0.3px', textTransform: 'uppercase' },
  input: {
    width: '100%', padding: '9px 12px',
    background: 'var(--bg-input)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', fontSize: '13px',
    color: 'var(--text-primary)', outline: 'none',
  },
  escrowInfo: {
    textAlign: 'center', padding: '16px 0', marginBottom: '16px',
  },
  escrowIcon: { fontSize: '32px', marginBottom: '8px' },
  escrowTitle: { fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 500, marginBottom: '8px' },
  escrowDesc: { fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.55 },
  escrowBreakdown: {
    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', padding: '12px 14px', marginBottom: '14px',
  },
  escrowRow: {
    display: 'flex', justifyContent: 'space-between',
    fontSize: '13px', color: 'var(--text-secondary)',
    paddingBottom: '6px', marginBottom: '6px',
  },
  escrowNote: {
    fontSize: '11px', color: 'var(--text-muted)',
    textAlign: 'center', marginTop: '8px',
  },
}
