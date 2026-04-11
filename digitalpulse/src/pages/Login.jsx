import { useState } from 'react'

const DEMO = { email: 'demo@digitalpulse.ai', password: 'demo123' }

export default function Login({ theme, toggleTheme, onLogin, onBack }) {
  const [mode, setMode] = useState('login') // login | signup
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const s = styles(theme)

  const update = (key, val) => { setForm(f => ({ ...f, [key]: val })); setError('') }

  const handleSubmit = async () => {
    if (mode === 'login') {
      if (!form.email || !form.password) { setError('Please fill in all fields.'); return }
      setLoading(true)
      await new Promise(r => setTimeout(r, 900))
      setLoading(false)
      if (form.email === DEMO.email && form.password === DEMO.password) {
        onLogin({ name: 'Demo User', email: form.email })
      } else if (form.email && form.password.length >= 4) {
        onLogin({ name: form.email.split('@')[0], email: form.email })
      } else {
        setError('Invalid credentials. Try demo@digitalpulse.ai / demo123')
      }
    } else {
      if (!form.name || !form.email || !form.password) { setError('Please fill in all fields.'); return }
      if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
      setLoading(true)
      await new Promise(r => setTimeout(r, 900))
      setLoading(false)
      onLogin({ name: form.name, email: form.email })
    }
  }

  return (
    <div style={s.root}>
      <div style={s.grain} />

      {/* Back */}
      <button style={s.backBtn} onClick={onBack}>← Back</button>

      {/* Theme toggle */}
      <button style={s.themeBtn} onClick={toggleTheme}>{theme === 'dark' ? '○' : '●'}</button>

      <div style={s.container} className="fade-up">
        {/* Left panel */}
        <div style={s.leftPanel}>
          <div style={s.leftTop}>
            <div style={s.logo}>
              <div style={s.logoMark}>◈</div>
              <span style={s.logoText}>DigitalPulse</span>
            </div>
            <div style={s.leftTagline}>
              <h2 style={s.leftHeadline}>The smartest way<br /><em style={s.italic}>to find clients.</em></h2>
              <p style={s.leftSub}>Scan any area. Detect opportunities. Reach out in seconds.</p>
            </div>
          </div>
          <div style={s.leftStats}>
            {[['63M+', 'Businesses to reach'], ['10s', 'Average scan time'], ['Free', 'To get started']].map(([v, l], i) => (
              <div key={i} style={s.leftStat}>
                <div style={s.leftStatVal}>{v}</div>
                <div style={s.leftStatLabel}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right panel - Form */}
        <div style={s.rightPanel}>
          <div style={s.formBox}>
            <h3 style={s.formTitle}>{mode === 'login' ? 'Welcome back' : 'Create account'}</h3>
            <p style={s.formSub}>
              {mode === 'login'
                ? 'Sign in to your DigitalPulse account'
                : 'Join thousands of freelancers finding clients daily'}
            </p>

            {/* Tab */}
            <div style={s.tabRow}>
              <button style={{ ...s.tab, ...(mode === 'login' ? s.tabActive : {}) }} onClick={() => { setMode('login'); setError('') }}>Sign In</button>
              <button style={{ ...s.tab, ...(mode === 'signup' ? s.tabActive : {}) }} onClick={() => { setMode('signup'); setError('') }}>Sign Up</button>
            </div>

            {mode === 'signup' && (
              <div style={s.field}>
                <label style={s.label}>Full Name</label>
                <input
                  style={s.input}
                  type="text"
                  placeholder="Vikram Sharma"
                  value={form.name}
                  onChange={e => update('name', e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                />
              </div>
            )}

            <div style={s.field}>
              <label style={s.label}>Email</label>
              <input
                style={s.input}
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => update('email', e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>

            <div style={s.field}>
              <label style={s.label}>Password</label>
              <input
                style={s.input}
                type="password"
                placeholder={mode === 'login' ? '••••••••' : 'Min 6 characters'}
                value={form.password}
                onChange={e => update('password', e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
            </div>

            {error && <div style={s.errorBox}>{error}</div>}

            <button
              style={{ ...s.submitBtn, ...(loading ? s.submitLoading : {}) }}
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <span style={s.spinner} />
              ) : (
                mode === 'login' ? 'Sign In →' : 'Create Account →'
              )}
            </button>

            {mode === 'login' && (
              <div style={s.demoHint}>
                Demo: <span style={s.demoCode}>demo@digitalpulse.ai</span> / <span style={s.demoCode}>demo123</span>
              </div>
            )}

            <div style={s.switchRow}>
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button style={s.switchBtn} onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError('') }}>
                {mode === 'login' ? 'Sign up free' : 'Sign in'}
              </button>
            </div>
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
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    padding: '24px',
  },
  grain: {
    position: 'fixed', inset: 0,
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'repeat', backgroundSize: '128px',
    pointerEvents: 'none', zIndex: 0,
    opacity: theme === 'dark' ? 0.6 : 0.3,
  },
  backBtn: {
    position: 'fixed', top: '20px', left: '24px',
    background: 'none', color: 'var(--text-secondary)',
    fontSize: '13px', fontWeight: 500,
    padding: '8px 12px', borderRadius: 'var(--radius-sm)',
    zIndex: 10, transition: 'color 0.2s',
  },
  themeBtn: {
    position: 'fixed', top: '20px', right: '24px',
    background: 'none', color: 'var(--text-secondary)',
    fontSize: '18px', padding: '8px', zIndex: 10,
  },
  container: {
    position: 'relative', zIndex: 1,
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    maxWidth: '900px', width: '100%',
    minHeight: '560px',
    borderRadius: 'var(--radius-xl)',
    overflow: 'hidden',
    border: '1px solid var(--border)',
    boxShadow: 'var(--shadow-lg)',
  },
  leftPanel: {
    background: theme === 'dark' ? '#161310' : '#1A1714',
    padding: '48px 40px',
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
  },
  leftTop: {},
  logo: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '48px' },
  logoMark: {
    width: '30px', height: '30px',
    background: 'var(--accent)', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '7px', fontSize: '14px', fontWeight: 700,
  },
  logoText: {
    fontFamily: 'var(--font-display)', fontSize: '16px',
    color: '#E8E4DD', fontWeight: 500,
  },
  leftTagline: {},
  leftHeadline: {
    fontFamily: 'var(--font-display)', fontSize: '32px',
    fontWeight: 300, color: '#F0ECE4', lineHeight: 1.2,
    letterSpacing: '-0.8px', marginBottom: '16px',
  },
  italic: { fontStyle: 'italic', color: 'var(--accent)' },
  leftSub: { fontSize: '14px', color: '#8A8480', lineHeight: 1.6 },
  leftStats: {
    display: 'flex', flexDirection: 'column', gap: '20px',
    borderTop: '1px solid #2A2820', paddingTop: '28px',
  },
  leftStat: { display: 'flex', alignItems: 'center', gap: '16px' },
  leftStatVal: {
    fontFamily: 'var(--font-display)', fontSize: '22px',
    fontWeight: 500, color: 'var(--accent)', minWidth: '52px',
  },
  leftStatLabel: { fontSize: '13px', color: '#8A8480' },
  rightPanel: {
    background: 'var(--bg-card)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '48px 40px',
  },
  formBox: { width: '100%' },
  formTitle: {
    fontFamily: 'var(--font-display)', fontSize: '26px',
    fontWeight: 500, marginBottom: '6px', letterSpacing: '-0.5px',
  },
  formSub: { fontSize: '13px', color: 'var(--text-muted)', marginBottom: '28px' },
  tabRow: {
    display: 'flex', gap: '4px',
    background: 'var(--bg-secondary)',
    borderRadius: 'var(--radius-sm)',
    padding: '4px', marginBottom: '24px',
  },
  tab: {
    flex: 1, padding: '8px', fontSize: '13px', fontWeight: 500,
    background: 'none', color: 'var(--text-muted)',
    borderRadius: '5px', transition: 'all 0.2s',
  },
  tabActive: {
    background: 'var(--bg-card)',
    color: 'var(--text-primary)',
    boxShadow: 'var(--shadow-sm)',
  },
  field: { marginBottom: '16px' },
  label: { display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: '6px', letterSpacing: '0.2px' },
  input: {
    width: '100%', padding: '10px 14px',
    background: 'var(--bg-input)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', fontSize: '14px',
    color: 'var(--text-primary)', outline: 'none',
    transition: 'border-color 0.2s',
  },
  errorBox: {
    background: 'var(--red-soft)', color: 'var(--red)',
    border: '1px solid var(--red)',
    borderRadius: 'var(--radius-sm)', padding: '10px 14px',
    fontSize: '13px', marginBottom: '14px',
    opacity: 0.9,
  },
  submitBtn: {
    width: '100%', padding: '12px',
    background: 'var(--accent)', color: '#fff',
    fontWeight: 600, fontSize: '14px',
    borderRadius: 'var(--radius-sm)', marginBottom: '16px',
    transition: 'background 0.2s', display: 'flex',
    alignItems: 'center', justifyContent: 'center', gap: '8px',
    boxShadow: '0 4px 16px rgba(191,122,34,0.25)',
  },
  submitLoading: { opacity: 0.7, cursor: 'not-allowed' },
  spinner: {
    width: '16px', height: '16px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff',
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
    display: 'inline-block',
  },
  demoHint: {
    fontSize: '12px', color: 'var(--text-muted)',
    textAlign: 'center', marginBottom: '12px',
  },
  demoCode: {
    fontFamily: 'monospace', background: 'var(--bg-secondary)',
    padding: '1px 5px', borderRadius: '3px', fontSize: '11px',
    color: 'var(--accent-text)',
  },
  switchRow: {
    textAlign: 'center', fontSize: '13px', color: 'var(--text-muted)',
  },
  switchBtn: {
    background: 'none', color: 'var(--accent-text)',
    fontSize: '13px', fontWeight: 500,
    paddingLeft: '4px',
  },
})
