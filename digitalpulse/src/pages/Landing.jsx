import { useState, useEffect } from 'react'

const stats = [
  { value: '63M+', label: 'Businesses in India' },
  { value: '78%', label: 'Have zero web presence' },
  { value: '10 sec', label: 'To scan an entire area' },
]

const features = [
  {
    icon: '◎',
    title: 'Area Intelligence',
    desc: 'Drop a pin. Set a radius. Instantly surface every business nearby — filtered by type, score, and opportunity.',
  },
  {
    icon: '◈',
    title: 'Digital Presence Score',
    desc: 'AI checks website, Google presence, social profiles, and ratings. Each lead gets a scored opportunity rating.',
  },
  {
    icon: '✦',
    title: 'AI Outreach Writer',
    desc: 'One click generates a personalized cold message — tailored to that business, in your voice, ready to send.',
  },
  {
    icon: '⬡',
    title: 'Freelancer Ecosystem',
    desc: 'Escrow-protected payments. Contract generation. Community backing. Never get ghosted by a client again.',
  },
  {
    icon: '⊕',
    title: 'WhatsApp Launch',
    desc: 'Approve messages and send to all leads in one batch. Each message opens pre-filled in WhatsApp.',
  },
  {
    icon: '◻',
    title: 'Lead Export',
    desc: 'Download your pipeline as CSV. Track status, notes, and follow-ups across every lead you contact.',
  },
]

export default function Landing({ theme, toggleTheme, onGetStarted }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { const t = setTimeout(() => setMounted(true), 60); return () => clearTimeout(t) }, [])

  const s = styles(theme)

  return (
    <div style={s.root}>
      {/* Grain overlay */}
      <div style={s.grain} />

      {/* Nav */}
      <nav style={s.nav}>
        <div style={s.logo}>
          <div style={s.logoMark}>◈</div>
          <span style={s.logoText}>DigitalPulse</span>
        </div>
        <div style={s.navRight}>
          <button style={s.themeBtn} onClick={toggleTheme} title="Toggle theme">
            {theme === 'dark' ? '○' : '●'}
          </button>
          <button style={s.navSignIn} onClick={onGetStarted}>Sign in</button>
          <button style={s.navCta} onClick={onGetStarted}>Get Started →</button>
        </div>
      </nav>

      {/* Hero */}
      <section style={s.hero}>
        <div className={mounted ? 'fade-up' : ''} style={s.badge}>
          <span style={s.badgeDot} />
          AI-Powered Lead Intelligence for Freelancers
        </div>

        <h1 className={mounted ? 'fade-up-delay-1' : ''} style={s.headline}>
          Find businesses<br />
          <em style={s.italic}>before</em> your<br />
          competitors do.
        </h1>

        <p className={mounted ? 'fade-up-delay-2' : ''} style={s.subtext}>
          Drop a pin on any area in India. DigitalPulse scans every business,
          detects who has no digital presence, scores the opportunity, and
          writes a personalized outreach message — all in under 10 seconds.
        </p>

        <div className={mounted ? 'fade-up-delay-3' : ''} style={s.ctaRow}>
          <button style={s.primaryBtn} onClick={onGetStarted}>
            Start Finding Leads
          </button>
          <span style={s.ctaNote}>Free to try · No credit card needed</span>
        </div>

        {/* Stats */}
        <div className={mounted ? 'fade-up-delay-4' : ''} style={s.statsRow}>
          {stats.map((stat, i) => (
            <div key={i} style={s.statItem}>
              <div style={s.statValue}>{stat.value}</div>
              <div style={s.statLabel}>{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Divider */}
      <div style={s.divider}>
        <span style={s.dividerText}>Everything you need to go from zero to paying client</span>
      </div>

      {/* Features */}
      <section style={s.featuresSection}>
        <div style={s.featuresGrid}>
          {features.map((f, i) => (
            <FeatureCard key={i} feature={f} theme={theme} delay={i * 60} />
          ))}
        </div>
      </section>

      {/* Ecosystem callout */}
      <section style={s.ecosystemSection}>
        <div style={s.ecosystemInner}>
          <div style={s.ecosystemLeft}>
            <div style={s.ecosystemTag}>Freelancer Protection</div>
            <h2 style={s.ecosystemHeadline}>
              Stop getting ghosted.<br />
              <em style={s.italic}>Start getting paid.</em>
            </h2>
            <p style={s.ecosystemText}>
              DigitalPulse isn't just lead generation — it's your entire freelance ecosystem.
              Escrow payments hold client funds before you start. AI-generated contracts
              protect your work. And a community of freelancers has your back.
            </p>
            <div style={s.pillRow}>
              {['Escrow Payments', 'AI Contracts', 'Freelancer Network', 'Client Ratings'].map((p, i) => (
                <span key={i} style={s.pill}>{p}</span>
              ))}
            </div>
          </div>
          <div style={s.ecosystemRight}>
            {[
              { icon: '🔒', title: 'Escrow Protection', desc: 'Client locks payment before work begins. You get paid on delivery. No disputes.' },
              { icon: '📋', title: 'Auto Contracts', desc: 'AI generates a project contract in seconds. Both parties sign digitally.' },
              { icon: '⭐', title: 'Client Reviews', desc: 'Bad payers get flagged. Good clients get rewarded. The community protects you.' },
            ].map((item, i) => (
              <div key={i} style={s.ecoCard}>
                <span style={s.ecoIcon}>{item.icon}</span>
                <div>
                  <div style={s.ecoTitle}>{item.title}</div>
                  <div style={s.ecoDesc}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section style={s.ctaBanner}>
        <h2 style={s.bannerHeadline}>63 million businesses. Thousands of developers.<br />We're connecting them — intelligently.</h2>
        <button style={s.bannerBtn} onClick={onGetStarted}>Get Started Free →</button>
      </section>

      {/* Footer */}
      <footer style={s.footer}>
        <div style={s.footerLogo}>
          <span style={s.footerLogoMark}>◈</span> DigitalPulse
        </div>
        <div style={s.footerText}>Built for India's freelancers. © 2026</div>
      </footer>
    </div>
  )
}

function FeatureCard({ feature, theme, delay }) {
  const [hovered, setHovered] = useState(false)
  const s = styles(theme)
  return (
    <div
      style={{...s.featureCard, ...(hovered ? s.featureCardHover : {})}}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={s.featureIcon}>{feature.icon}</div>
      <div style={s.featureTitle}>{feature.title}</div>
      <div style={s.featureDesc}>{feature.desc}</div>
    </div>
  )
}

const styles = (theme) => ({
  root: {
    minHeight: '100vh',
    background: 'var(--bg-primary)',
    position: 'relative',
    overflow: 'hidden',
  },
  grain: {
    position: 'fixed',
    inset: 0,
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'repeat',
    backgroundSize: '128px',
    pointerEvents: 'none',
    zIndex: 0,
    opacity: theme === 'dark' ? 0.6 : 0.3,
  },
  nav: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 48px',
    height: '64px',
    background: theme === 'dark' ? 'rgba(14,13,10,0.85)' : 'rgba(246,243,238,0.85)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid var(--border)',
  },
  logo: { display: 'flex', alignItems: 'center', gap: '10px' },
  logoMark: {
    width: '32px', height: '32px',
    background: 'var(--accent)',
    color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 700,
  },
  logoText: {
    fontFamily: 'var(--font-display)',
    fontSize: '18px',
    fontWeight: 600,
    color: 'var(--text-primary)',
    letterSpacing: '-0.3px',
  },
  navRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  themeBtn: {
    background: 'none',
    color: 'var(--text-secondary)',
    fontSize: '18px',
    padding: '6px 10px',
    borderRadius: 'var(--radius-sm)',
    transition: 'color 0.2s',
  },
  navSignIn: {
    background: 'none',
    color: 'var(--text-secondary)',
    fontSize: '14px',
    padding: '8px 14px',
    borderRadius: 'var(--radius-sm)',
    transition: 'color 0.2s',
  },
  navCta: {
    background: 'var(--accent)',
    color: '#fff',
    fontSize: '13px',
    fontWeight: 500,
    padding: '8px 18px',
    borderRadius: 'var(--radius-sm)',
    transition: 'background 0.2s',
  },
  hero: {
    position: 'relative',
    zIndex: 1,
    maxWidth: '780px',
    margin: '0 auto',
    padding: '100px 32px 80px',
    textAlign: 'center',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    background: 'var(--accent-soft)',
    color: 'var(--accent-text)',
    fontSize: '12px',
    fontWeight: 500,
    padding: '6px 14px',
    borderRadius: '100px',
    marginBottom: '32px',
    border: '1px solid var(--accent)',
    opacity: 0.9,
    letterSpacing: '0.3px',
  },
  badgeDot: {
    width: '6px', height: '6px',
    borderRadius: '50%',
    background: 'var(--accent)',
    animation: 'pulse 2s infinite',
  },
  headline: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(48px, 7vw, 80px)',
    fontWeight: 300,
    lineHeight: 1.08,
    color: 'var(--text-primary)',
    marginBottom: '28px',
    letterSpacing: '-2px',
  },
  italic: {
    fontStyle: 'italic',
    color: 'var(--accent-text)',
    fontWeight: 300,
  },
  subtext: {
    fontSize: '17px',
    lineHeight: 1.7,
    color: 'var(--text-secondary)',
    marginBottom: '40px',
    maxWidth: '580px',
    margin: '0 auto 40px',
  },
  ctaRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '20px',
    marginBottom: '60px',
    flexWrap: 'wrap',
  },
  primaryBtn: {
    background: 'var(--accent)',
    color: '#fff',
    fontSize: '15px',
    fontWeight: 500,
    padding: '14px 32px',
    borderRadius: 'var(--radius-md)',
    transition: 'all 0.2s',
    boxShadow: '0 4px 20px rgba(191,122,34,0.3)',
    letterSpacing: '0.1px',
  },
  ctaNote: {
    fontSize: '13px',
    color: 'var(--text-muted)',
  },
  statsRow: {
    display: 'flex',
    justifyContent: 'center',
    gap: '0',
    borderTop: '1px solid var(--border)',
    paddingTop: '40px',
  },
  statItem: {
    flex: 1,
    maxWidth: '180px',
    textAlign: 'center',
    borderRight: '1px solid var(--border)',
    padding: '0 32px',
  },
  statValue: {
    fontFamily: 'var(--font-display)',
    fontSize: '36px',
    fontWeight: 500,
    color: 'var(--text-primary)',
    letterSpacing: '-1px',
  },
  statLabel: {
    fontSize: '12px',
    color: 'var(--text-muted)',
    marginTop: '4px',
    letterSpacing: '0.3px',
    textTransform: 'uppercase',
  },
  divider: {
    position: 'relative',
    zIndex: 1,
    textAlign: 'center',
    padding: '0 32px 48px',
  },
  dividerText: {
    fontSize: '13px',
    color: 'var(--text-muted)',
    letterSpacing: '1px',
    textTransform: 'uppercase',
  },
  featuresSection: {
    position: 'relative',
    zIndex: 1,
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '0 32px 100px',
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1px',
    background: 'var(--border)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
  },
  featureCard: {
    background: 'var(--bg-card)',
    padding: '32px',
    transition: 'background 0.2s',
    cursor: 'default',
  },
  featureCardHover: {
    background: 'var(--accent-soft)',
  },
  featureIcon: {
    fontSize: '22px',
    color: 'var(--accent)',
    marginBottom: '16px',
  },
  featureTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '18px',
    fontWeight: 500,
    color: 'var(--text-primary)',
    marginBottom: '10px',
  },
  featureDesc: {
    fontSize: '14px',
    lineHeight: 1.65,
    color: 'var(--text-secondary)',
  },
  ecosystemSection: {
    position: 'relative',
    zIndex: 1,
    background: 'var(--bg-secondary)',
    borderTop: '1px solid var(--border)',
    borderBottom: '1px solid var(--border)',
    padding: '80px 32px',
  },
  ecosystemInner: {
    maxWidth: '1100px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '80px',
    alignItems: 'center',
  },
  ecosystemLeft: {},
  ecosystemTag: {
    display: 'inline-block',
    fontSize: '11px',
    fontWeight: 600,
    color: 'var(--accent-text)',
    letterSpacing: '1.5px',
    textTransform: 'uppercase',
    marginBottom: '20px',
  },
  ecosystemHeadline: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(32px, 4vw, 48px)',
    fontWeight: 300,
    lineHeight: 1.15,
    letterSpacing: '-1px',
    marginBottom: '20px',
  },
  ecosystemText: {
    fontSize: '15px',
    lineHeight: 1.7,
    color: 'var(--text-secondary)',
    marginBottom: '28px',
  },
  pillRow: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  pill: {
    fontSize: '12px',
    fontWeight: 500,
    padding: '5px 12px',
    borderRadius: '100px',
    background: 'var(--bg-tertiary)',
    color: 'var(--text-secondary)',
    border: '1px solid var(--border)',
  },
  ecosystemRight: { display: 'flex', flexDirection: 'column', gap: '16px' },
  ecoCard: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '16px',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '20px',
  },
  ecoIcon: { fontSize: '24px', flexShrink: 0, marginTop: '2px' },
  ecoTitle: {
    fontWeight: 500,
    fontSize: '14px',
    marginBottom: '4px',
    color: 'var(--text-primary)',
  },
  ecoDesc: {
    fontSize: '13px',
    color: 'var(--text-secondary)',
    lineHeight: 1.55,
  },
  ctaBanner: {
    position: 'relative',
    zIndex: 1,
    textAlign: 'center',
    padding: '100px 32px',
    maxWidth: '700px',
    margin: '0 auto',
  },
  bannerHeadline: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(24px, 3.5vw, 40px)',
    fontWeight: 300,
    lineHeight: 1.3,
    letterSpacing: '-0.8px',
    marginBottom: '36px',
  },
  bannerBtn: {
    background: 'var(--accent)',
    color: '#fff',
    fontSize: '15px',
    fontWeight: 500,
    padding: '14px 36px',
    borderRadius: 'var(--radius-md)',
    boxShadow: '0 4px 20px rgba(191,122,34,0.3)',
  },
  footer: {
    position: 'relative',
    zIndex: 1,
    borderTop: '1px solid var(--border)',
    padding: '28px 48px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerLogo: {
    fontFamily: 'var(--font-display)',
    fontSize: '15px',
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  footerLogoMark: { color: 'var(--accent)' },
  footerText: { fontSize: '13px', color: 'var(--text-muted)' },
})
