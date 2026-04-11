import { useState } from 'react'

const steps = [
  {
    id: 'role',
    question: 'What best describes you?',
    sub: 'This helps us tailor your experience.',
    type: 'single',
    options: ['Freelance Web Developer', 'Freelance Designer', 'Digital Marketing Agency', 'Solo Consultant', 'Other'],
  },
  {
    id: 'businessTypes',
    question: 'What types of businesses do you want to target?',
    sub: 'Select all that apply. You can change this later.',
    type: 'multi',
    options: ['Restaurants & Cafés', 'Retail Shops', 'Healthcare & Clinics', 'Salons & Spas', 'Education & Coaching', 'Real Estate', 'Gyms & Fitness', 'Local Services', 'Hotels & Hospitality', 'All of the above'],
  },
  {
    id: 'tone',
    question: 'How should your AI write outreach messages?',
    sub: 'This sets the tone of every message the AI generates for you.',
    type: 'single',
    options: ['Friendly & Conversational', 'Professional & Formal', 'Direct & Brief', 'Enthusiastic & Engaging'],
  },
  {
    id: 'goal',
    question: 'What is your primary goal with DigitalPulse?',
    sub: 'We\'ll optimize your dashboard for this.',
    type: 'single',
    options: ['Find new clients fast', 'Build a steady lead pipeline', 'Automate my outreach', 'Manage existing projects too'],
  },
  {
    id: 'protection',
    question: 'Are you interested in freelancer payment protection?',
    sub: 'Our escrow system ensures you always get paid for your work.',
    type: 'single',
    options: ['Yes — protect all my payments', 'Maybe for larger projects', 'I\'ll handle payments myself', 'Tell me more later'],
  },
]

export default function Onboarding({ theme, user, onComplete }) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const [animating, setAnimating] = useState(false)

  const s = styles(theme)
  const current = steps[step]
  const progress = ((step) / steps.length) * 100

  const selectOption = (opt) => {
    if (current.type === 'single') {
      setAnswers(a => ({ ...a, [current.id]: opt }))
    } else {
      setAnswers(a => {
        const existing = a[current.id] || []
        const updated = existing.includes(opt)
          ? existing.filter(o => o !== opt)
          : [...existing, opt]
        return { ...a, [current.id]: updated }
      })
    }
  }

  const isSelected = (opt) => {
    const val = answers[current.id]
    if (current.type === 'single') return val === opt
    return Array.isArray(val) && val.includes(opt)
  }

  const canNext = () => {
    const val = answers[current.id]
    if (!val) return false
    if (Array.isArray(val)) return val.length > 0
    return true
  }

  const next = () => {
    if (!canNext()) return
    if (step < steps.length - 1) {
      setAnimating(true)
      setTimeout(() => {
        setStep(s => s + 1)
        setAnimating(false)
      }, 250)
    } else {
      onComplete({ ...answers, userName: user?.name })
    }
  }

  const back = () => {
    if (step > 0) {
      setAnimating(true)
      setTimeout(() => {
        setStep(s => s - 1)
        setAnimating(false)
      }, 200)
    }
  }

  return (
    <div style={s.root}>
      <div style={s.grain} />

      {/* Top bar */}
      <div style={s.topBar}>
        <div style={s.logo}>
          <div style={s.logoMark}>◈</div>
          <span style={s.logoText}>DigitalPulse</span>
        </div>
        <div style={s.stepCount}>{step + 1} / {steps.length}</div>
      </div>

      {/* Progress bar */}
      <div style={s.progressTrack}>
        <div style={{ ...s.progressFill, width: `${progress}%` }} />
      </div>

      {/* Content */}
      <div style={s.content}>
        <div style={s.greeting}>
          Hey {user?.name?.split(' ')[0] || 'there'} 👋 Let's set up your profile
        </div>

        <div style={{
          ...s.card,
          opacity: animating ? 0 : 1,
          transform: animating ? 'translateY(10px)' : 'translateY(0)',
          transition: 'all 0.25s ease',
        }}>
          <div style={s.aiChip}>
            <span style={s.aiDot}>◈</span>
            DigitalPulse AI
          </div>

          <h2 style={s.question}>{current.question}</h2>
          <p style={s.questionSub}>{current.sub}</p>

          {current.type === 'multi' && (
            <div style={s.multiHint}>Select multiple</div>
          )}

          <div style={s.optionGrid}>
            {current.options.map((opt, i) => (
              <button
                key={i}
                style={{ ...s.option, ...(isSelected(opt) ? s.optionSelected : {}) }}
                onClick={() => selectOption(opt)}
              >
                <span style={s.optionCheck}>{isSelected(opt) ? '✓' : ''}</span>
                {opt}
              </button>
            ))}
          </div>

          <div style={s.btnRow}>
            {step > 0 && (
              <button style={s.backBtn} onClick={back}>← Back</button>
            )}
            <button
              style={{ ...s.nextBtn, ...(canNext() ? {} : s.nextBtnDisabled) }}
              onClick={next}
              disabled={!canNext()}
            >
              {step === steps.length - 1 ? 'Enter Dashboard →' : 'Continue →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = (theme) => ({
  root: {
    minHeight: '100vh',
    background: 'var(--bg-primary)',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
  },
  grain: {
    position: 'fixed', inset: 0,
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'repeat', backgroundSize: '128px',
    pointerEvents: 'none', zIndex: 0,
    opacity: theme === 'dark' ? 0.6 : 0.3,
  },
  topBar: {
    position: 'relative', zIndex: 1,
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '20px 32px',
  },
  logo: { display: 'flex', alignItems: 'center', gap: '10px' },
  logoMark: {
    width: '28px', height: '28px', background: 'var(--accent)',
    color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '7px', fontSize: '13px', fontWeight: 700,
  },
  logoText: {
    fontFamily: 'var(--font-display)', fontSize: '16px',
    fontWeight: 500, color: 'var(--text-primary)',
  },
  stepCount: { fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 },
  progressTrack: {
    position: 'relative', zIndex: 1,
    height: '2px', background: 'var(--border)',
  },
  progressFill: {
    height: '100%', background: 'var(--accent)',
    transition: 'width 0.4s cubic-bezier(0.22,1,0.36,1)',
  },
  content: {
    position: 'relative', zIndex: 1,
    flex: 1, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    padding: '48px 24px',
  },
  greeting: {
    fontSize: '14px', color: 'var(--text-muted)',
    marginBottom: '24px', letterSpacing: '0.2px',
  },
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xl)',
    padding: '40px',
    width: '100%',
    maxWidth: '600px',
    boxShadow: 'var(--shadow-md)',
  },
  aiChip: {
    display: 'inline-flex', alignItems: 'center', gap: '6px',
    fontSize: '11px', fontWeight: 600, color: 'var(--accent-text)',
    background: 'var(--accent-soft)', border: '1px solid var(--accent)',
    padding: '4px 10px', borderRadius: '100px',
    marginBottom: '20px', letterSpacing: '0.5px',
    textTransform: 'uppercase',
  },
  aiDot: { fontSize: '10px' },
  question: {
    fontFamily: 'var(--font-display)', fontSize: '24px',
    fontWeight: 500, marginBottom: '8px', letterSpacing: '-0.4px',
  },
  questionSub: {
    fontSize: '13px', color: 'var(--text-muted)',
    marginBottom: '20px', lineHeight: 1.5,
  },
  multiHint: {
    display: 'inline-block', fontSize: '11px', color: 'var(--accent-text)',
    background: 'var(--accent-soft)', padding: '3px 8px',
    borderRadius: '4px', marginBottom: '16px', fontWeight: 500,
  },
  optionGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '8px', marginBottom: '28px',
  },
  option: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '12px 16px',
    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', fontSize: '14px',
    color: 'var(--text-secondary)', textAlign: 'left',
    transition: 'all 0.18s',
    cursor: 'pointer',
  },
  optionSelected: {
    background: 'var(--accent-soft)',
    border: '1px solid var(--accent)',
    color: 'var(--text-primary)',
  },
  optionCheck: {
    width: '18px', height: '18px',
    border: '1.5px solid var(--border-strong)',
    borderRadius: '4px', fontSize: '11px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: 'var(--accent)', fontWeight: 700, flexShrink: 0,
  },
  btnRow: { display: 'flex', gap: '12px', justifyContent: 'flex-end' },
  backBtn: {
    background: 'none', color: 'var(--text-secondary)',
    fontSize: '14px', fontWeight: 500,
    padding: '10px 20px',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)',
    transition: 'all 0.2s',
  },
  nextBtn: {
    background: 'var(--accent)', color: '#fff',
    fontSize: '14px', fontWeight: 600,
    padding: '10px 28px',
    borderRadius: 'var(--radius-sm)',
    transition: 'all 0.2s',
    boxShadow: '0 4px 14px rgba(191,122,34,0.25)',
  },
  nextBtnDisabled: {
    opacity: 0.35, cursor: 'not-allowed',
  },
})
