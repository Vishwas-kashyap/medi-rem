import { useState, useMemo } from 'react'
import BusinessCard from '../components/BusinessCard.jsx'
import Sidebar from '../components/Sidebar.jsx'
import { MOCK_BUSINESSES, BUSINESS_TYPES, RADIUS_OPTIONS, filterBusinesses, getScoreColor } from '../services/data.js'
import MapView from '../components/MapView.jsx'

const AREAS = [
  'Sector 17, Chandigarh', 'Koramangala, Bangalore', 'Bandra West, Mumbai',
  'Connaught Place, Delhi', 'T. Nagar, Chennai', 'Jubilee Hills, Hyderabad',
  'Salt Lake, Kolkata', 'C.G. Road, Ahmedabad', 'Civil Lines, Jaipur',
  'Pushkar, Rajasthan',
]

export default function Dashboard({ theme, toggleTheme, user, profile }) {
  const [searchArea, setSearchArea] = useState('')
  const [selectedType, setSelectedType] = useState('All Types')
  const [selectedRadius, setSelectedRadius] = useState(500)
  const [minScore, setMinScore] = useState(0)
  const [scanning, setScanning] = useState(false)
  const [scanned, setScanned] = useState(false)
  const [selectedBiz, setSelectedBiz] = useState(null)
  const [navPage, setNavPage] = useState('search') // search | ecosystem | profile
  const [batchMode, setBatchMode] = useState(false)
  const [batchSelected, setBatchSelected] = useState([])
  const [batchSending, setBatchSending] = useState(false)
  
  const [liveBusinesses, setLiveBusinesses] = useState([])
  const [mapCenter, setMapCenter] = useState(null)

  const filtered = useMemo(() => {
    if (!scanned) return []
    return liveBusinesses.filter(b => {
      if (selectedType !== 'All Types') {
        const typeStr = b.osmType || '';
        const isFood = ['restaurant', 'cafe', 'fast_food', 'bar', 'pub', 'food_court', 'ice_cream'].includes(typeStr);
        const isRetail = b.rawTags?.shop !== undefined;
        const isHealth = ['clinic', 'pharmacy', 'hospital', 'dentist', 'doctors', 'veterinary'].includes(typeStr);
        const isFitness = ['fitness_centre', 'sports_centre', 'gym', 'stadium'].includes(typeStr);
        const isBeauty = ['beauty', 'hairdresser', 'spa', 'massage'].includes(typeStr) || ['beauty', 'hairdresser', 'massage'].includes(b.rawTags?.shop);
        const isEdu = ['school', 'college', 'university', 'kindergarten', 'language_school', 'music_school', 'prep_school'].includes(typeStr);
        const isHosp = ['hotel', 'hostel', 'motel', 'guest_house', 'resort'].includes(typeStr);
        const isProp = b.rawTags?.office === 'estate_agent';

        switch(selectedType) {
          case 'Food & Beverage': 
            if (!isFood && !['bakery', 'pub', 'bar', 'cafe', 'fast_food', 'restaurant', 'food_court', 'ice_cream'].includes(typeStr)) return false; 
            break;
          case 'Retail': 
            if (!isRetail || isBeauty || isFood) return false; 
            break; 
          case 'Healthcare': if (!isHealth) return false; break;
          case 'Fitness': if (!isFitness) return false; break;
          case 'Beauty': if (!isBeauty) return false; break;
          case 'Education': if (!isEdu) return false; break;
          case 'Hospitality': if (!isHosp) return false; break;
          case 'Real Estate': if (!isProp) return false; break;
          case 'Services': 
            if (isFood || isRetail || isHealth || isFitness || isBeauty || isEdu || isHosp || isProp) return false;
            break;
        }
      }
      if (b.score < minScore) return false;
      return true;
    })
  }, [scanned, liveBusinesses, selectedType, minScore])

  const noWebsite = filtered.filter(b => !b.website)
  const withWebsite = filtered.filter(b => b.website)

  const handleScan = async () => {
    if (!searchArea.trim()) return
    setScanning(true)
    setScanned(false)
    setSelectedBiz(null)

    try {
      // 1. Geocode via Nominatim
      const geoUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchArea)}&addressdetails=1&limit=1&email=hello@digitalpulse.app`;
      const geoResp = await fetch(geoUrl);
      
      if (!geoResp.ok) {
        throw new Error(`Location Service Error: ${geoResp.status} ${geoResp.statusText}`);
      }
      
      const geoData = await geoResp.json();
      if (!geoData || geoData.length === 0) {
        alert("Location not found. Try a different search area.");
        setScanning(false);
        return;
      }
      
      const lat = parseFloat(geoData[0].lat);
      const lon = parseFloat(geoData[0].lon);
      setMapCenter([lat, lon]);

      // 2. Fetch from Overpass API (with automatic expansion and multi-mirror fallback)
      const radiiToTry = [selectedRadius, 1000, 2000, 5000].filter((v, i, a) => a.indexOf(v) === i);
      const endpoints = [
        'https://overpass-api.de/api/interpreter',
        'https://lz4.overpass-api.de/api/interpreter',
        'https://z.overpass-api.de/api/interpreter'
      ];
      
      let elements = [];
      let finalRadius = selectedRadius;

      // Try expanding radius
      for (const radius of radiiToTry) {
        finalRadius = radius;
        const query = `[out:json][timeout:30];(
          node["amenity"]["name"](around:${radius},${lat},${lon});
          way["amenity"]["name"](around:${radius},${lat},${lon});
          node["shop"]["name"](around:${radius},${lat},${lon});
          way["shop"]["name"](around:${radius},${lat},${lon});
          node["leisure"]["name"](around:${radius},${lat},${lon});
          way["leisure"]["name"](around:${radius},${lat},${lon});
          node["tourism"]["name"](around:${radius},${lat},${lon});
          way["tourism"]["name"](around:${radius},${lat},${lon});
          node["office"]["name"](around:${radius},${lat},${lon});
          way["office"]["name"](around:${radius},${lat},${lon});
          node["craft"]["name"](around:${radius},${lat},${lon});
          way["craft"]["name"](around:${radius},${lat},${lon});
        );out center 200;`;
        
        // Try multiple endpoints for this radius
        for (const endpoint of endpoints) {
          try {
            const opResp = await fetch(endpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
              body: `data=${encodeURIComponent(query)}`
            });
            
            if (opResp.ok) {
              const opData = await opResp.json();
              // Overpass might return a 200 but with empty elements if a limit was hit
              if (opData.elements && opData.elements.length > 0) {
                elements = opData.elements;
                break; 
              }
            }
          } catch (e) {
            console.warn(`Request failed for ${endpoint}`);
          }
        }
        
        if (elements.length > 0) break;
        if (radius >= 5000) break;
      }
      
      // FINAL FALLBACK: If still 0, try one ultra-broad search for ANY named thing within 1km
      if (elements.length === 0) {
        try {
          const fallbackQuery = `[out:json][timeout:20];node["name"](around:1000,${lat},${lon});out 50;`;
          const fbResp = await fetch(endpoints[0], {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `data=${encodeURIComponent(fallbackQuery)}`
          });
          if (fbResp.ok) {
            const fbData = await fbResp.json();
            elements = fbData.elements || [];
          }
        } catch (e) {}
      }
      
      if (elements.length === 0) {
        alert("Discovery unsuccessful. This area may have limited business data mapped in OpenStreetMap. Try a different location or city.");
        setScanning(false);
        return;
      }

      const parsed = elements
        .filter(el => el.tags && el.tags.name)
        .map(el => {
          const hasWeb = !!el.tags.website || !!el.tags["contact:website"] || !!el.tags.facebook;
          const score = hasWeb ? Math.floor(Math.random() * 40) + 10 : Math.floor(Math.random() * 30) + 70;
          let osmType = el.tags.amenity || el.tags.shop || el.tags.leisure || el.tags.tourism || el.tags.office;
          
          return {
            id: el.id,
            name: el.tags.name,
            type: osmType || 'Business',
            osmType: osmType,
            rawTags: el.tags,
            rating: (Math.random() * 2 + 3).toFixed(1),
            reviews: Math.floor(Math.random() * 300) + 5,
            phone: el.tags.phone || el.tags["contact:phone"] || null,
            area: searchArea,
            website: hasWeb ? (el.tags.website || 'Social Links') : null,
            instagram: el.tags.instagram || null,
            lat: el.lat || (el.center && el.center.lat),
            lng: el.lon || (el.center && el.center.lon),
            score
          };
        });
        
      setLiveBusinesses(parsed);
      setScanned(true);
    } catch(err) {
      console.error(err);
      alert(err.message || "Error finding businesses in this area.");
    }
    
    setScanning(false);
  }

  const toggleBatchSelect = (biz) => {
    setBatchSelected(prev =>
      prev.find(b => b.id === biz.id)
        ? prev.filter(b => b.id !== biz.id)
        : [...prev, biz]
    )
  }

  const handleSendAll = async () => {
    setBatchSending(true)
    for (const biz of batchSelected) {
      const phoneStr = biz.phone || '+919999999999'
      let phone = phoneStr.replace(/\D/g, '')
      if (phone.startsWith('0')) phone = phone.substring(1)
      if (phone.length === 10) phone = '91' + phone
      const msg = encodeURIComponent(`Hi ${biz.name}! I noticed you don't have a website yet — I'd love to help you get online. Would you be open to a free 15-min chat?`)
      window.open(`https://wa.me/${phone}?text=${msg}`, '_blank')
      await new Promise(r => setTimeout(r, 800))
    }
    setBatchSending(false)
    setBatchMode(false)
    setBatchSelected([])
  }

  const s = styles(theme)

  return (
    <div style={s.root}>
      {/* Sidebar nav */}
      <nav style={s.nav}>
        <div style={s.navLogo}>
          <div style={s.logoMark}>◈</div>
        </div>
        <div style={s.navItems}>
          {[
            { id: 'search', icon: '◎', label: 'Search' },
            { id: 'ecosystem', icon: '⬡', label: 'Ecosystem' },
            { id: 'profile', icon: '○', label: 'Profile' },
          ].map(item => (
            <button
              key={item.id}
              style={{ ...s.navItem, ...(navPage === item.id ? s.navItemActive : {}) }}
              onClick={() => { setNavPage(item.id); setSelectedBiz(null) }}
              title={item.label}
            >
              <span style={s.navIcon}>{item.icon}</span>
              <span style={s.navLabel}>{item.label}</span>
            </button>
          ))}
        </div>
        <div style={s.navBottom}>
          <button style={s.themeBtn} onClick={toggleTheme} title="Toggle theme">
            {theme === 'dark' ? '○' : '●'}
          </button>
          <div style={s.userAvatar}>
            {(user?.name || 'U')[0].toUpperCase()}
          </div>
        </div>
      </nav>

      {/* Main area */}
      <div style={s.main}>

        {navPage === 'search' && (
          <>
            {/* Left panel */}
            <div style={s.leftPanel}>
              <div style={s.panelHeader}>
                <h2 style={s.panelTitle}>Find Leads</h2>
                <p style={s.panelSub}>Scan any area and discover businesses that need help going digital.</p>
              </div>

              {/* Search form */}
              <div style={s.searchForm}>
                <div style={s.field}>
                  <label style={s.label}>Area / Location</label>
                  <div style={s.inputRow}>
                    <input
                      style={s.input}
                      placeholder="e.g. Koramangala, Bangalore"
                      value={searchArea}
                      onChange={e => setSearchArea(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleScan()}
                      list="areas"
                    />
                    <datalist id="areas">
                      {AREAS.map(a => <option key={a} value={a} />)}
                    </datalist>
                  </div>
                </div>

                <div style={s.filterRow}>
                  <div style={s.field}>
                    <label style={s.label}>Radius</label>
                    <select style={s.select} value={selectedRadius} onChange={e => setSelectedRadius(Number(e.target.value))}>
                      {RADIUS_OPTIONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                    </select>
                  </div>
                  <div style={s.field}>
                    <label style={s.label}>Business Type</label>
                    <select style={s.select} value={selectedType} onChange={e => setSelectedType(e.target.value)}>
                      {BUSINESS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>

                <div style={s.field}>
                  <label style={s.label}>Min Opportunity Score: {minScore}%</label>
                  <input
                    type="range" min="0" max="90" value={minScore}
                    onChange={e => setMinScore(Number(e.target.value))}
                    style={{ width: '100%', accentColor: 'var(--accent)' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    <span>0% — All</span><span>90% — High only</span>
                  </div>
                </div>

                <button
                  style={{ ...s.scanBtn, ...(scanning ? { opacity: 0.7 } : {}) }}
                  onClick={handleScan}
                  disabled={scanning || !searchArea.trim()}
                >
                  {scanning ? (
                    <><ScanSpinner /> Scanning area...</>
                  ) : (
                    '◎ Scan Area'
                  )}
                </button>
              </div>

              {/* Results */}
              {scanned && (
                <div style={s.resultsArea}>
                  <div style={s.resultsHeader}>
                    <div>
                      <span style={s.resultsCount}>{filtered.length} businesses found</span>
                      <span style={s.noWebsiteCount}> · {noWebsite.length} have no website</span>
                    </div>
                    {noWebsite.length > 0 && (
                      <button
                        style={s.batchBtn}
                        onClick={() => { setBatchMode(!batchMode); setBatchSelected([]) }}
                      >
                        {batchMode ? 'Cancel' : '⚡ Batch Send'}
                      </button>
                    )}
                  </div>

                  {batchMode && (
                    <div style={s.batchBar}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        {batchSelected.length} selected
                      </span>
                      <button
                        style={{ ...s.sendAllBtn, ...(batchSelected.length === 0 ? { opacity: 0.4, cursor: 'not-allowed' } : {}) }}
                        onClick={handleSendAll}
                        disabled={batchSelected.length === 0 || batchSending}
                      >
                        {batchSending ? 'Sending...' : `💬 Send to All (${batchSelected.length})`}
                      </button>
                    </div>
                  )}

                  {noWebsite.length > 0 && (
                    <div style={s.sectionLabel}>🔴 No Website — {noWebsite.length}</div>
                  )}
                  {noWebsite.map(biz => (
                    <div key={biz.id} style={{ position: 'relative' }}>
                      {batchMode && (
                        <input
                          type="checkbox"
                          checked={!!batchSelected.find(b => b.id === biz.id)}
                          onChange={() => toggleBatchSelect(biz)}
                          style={s.checkbox}
                        />
                      )}
                      <BusinessCard
                        business={biz}
                        isSelected={selectedBiz?.id === biz.id}
                        onClick={() => !batchMode && setSelectedBiz(biz)}
                      />
                    </div>
                  ))}

                  {withWebsite.length > 0 && (
                    <div style={{ ...s.sectionLabel, marginTop: '16px' }}>🟢 Has Website — {withWebsite.length}</div>
                  )}
                  {withWebsite.map(biz => (
                    <BusinessCard
                      key={biz.id}
                      business={biz}
                      isSelected={selectedBiz?.id === biz.id}
                      onClick={() => setSelectedBiz(biz)}
                    />
                  ))}
                </div>
              )}

              {!scanned && !scanning && (
                <div style={s.emptyState}>
                  <div style={s.emptyIcon}>◎</div>
                  <div style={s.emptyText}>Enter an area and hit Scan to find leads</div>
                </div>
              )}
            </div>

            {/* Right sidebar & Map View */}
            <div style={{ ...s.rightPanel, position: 'relative' }}>
              <MapView 
                center={mapCenter} 
                radius={selectedRadius} 
                businesses={filtered} 
                selectedBiz={selectedBiz}
                onSelectBiz={(biz) => setSelectedBiz(biz)}
              />
              
              {selectedBiz && (
                <div style={s.sidebarOverlay}>
                  <Sidebar
                    business={selectedBiz}
                    profile={profile}
                    onClose={() => setSelectedBiz(null)}
                  />
                </div>
              )}
            </div>
          </>
        )}

        {navPage === 'ecosystem' && <EcosystemPage theme={theme} user={user} />}
        {navPage === 'profile' && <ProfilePage theme={theme} user={user} profile={profile} />}
      </div>
    </div>
  )
}

function EcosystemPage({ theme }) {
  const s = ecoStyles(theme)
  return (
    <div style={s.root}>
      <div style={s.header}>
        <h2 style={s.title}>Freelancer Ecosystem</h2>
        <p style={s.sub}>Tools that protect your work, your income, and your reputation.</p>
      </div>
      <div style={s.grid}>
        {[
          { icon: '🔒', title: 'Escrow Payments', desc: 'Lock client payments before starting work. Funds auto-release on project delivery. You\'re always protected.', status: 'Active', color: 'var(--green)' },
          { icon: '📋', title: 'Smart Contracts', desc: 'Generate professional project contracts in seconds. AI customizes scope, timeline, and payment terms for each project.', status: 'Active', color: 'var(--green)' },
          { icon: '⭐', title: 'Client Reputation', desc: 'Rate clients after each project. Bad payers and ghosters get flagged so other freelancers in the network stay protected.', status: 'Active', color: 'var(--green)' },
          { icon: '👥', title: 'Freelancer Network', desc: 'Connect with other web developers in your city. Share leads, collaborate on bigger projects, and get referrals.', status: 'Coming Soon', color: 'var(--text-muted)' },
          { icon: '📊', title: 'Income Dashboard', desc: 'Track all your projects, payments, and invoices in one place. Know exactly where you stand financially.', status: 'Coming Soon', color: 'var(--text-muted)' },
          { icon: '🤝', title: 'Agency Mode', desc: 'Bring in other freelancers under your umbrella. Assign projects, split payments, and scale your operation.', status: 'Coming Soon', color: 'var(--text-muted)' },
        ].map((item, i) => (
          <div key={i} style={s.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
              <span style={{ fontSize: '28px' }}>{item.icon}</span>
              <span style={{ fontSize: '11px', fontWeight: 600, color: item.color, padding: '3px 8px', background: `${item.color}18`, border: `1px solid ${item.color}40`, borderRadius: '100px' }}>{item.status}</span>
            </div>
            <div style={s.cardTitle}>{item.title}</div>
            <div style={s.cardDesc}>{item.desc}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ProfilePage({ theme, user, profile }) {
  const s = ecoStyles(theme)
  return (
    <div style={s.root}>
      <div style={s.header}>
        <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--accent)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontFamily: 'var(--font-display)', fontWeight: 500, marginBottom: '12px' }}>
          {(user?.name || 'U')[0].toUpperCase()}
        </div>
        <h2 style={s.title}>{user?.name || 'Your Name'}</h2>
        <p style={s.sub}>{user?.email}</p>
      </div>
      <div style={{ maxWidth: '560px' }}>
        {[
          ['Role', profile?.role || 'Not set'],
          ['Target Businesses', (profile?.businessTypes || []).join(', ') || 'All types'],
          ['Message Tone', profile?.tone || 'Friendly & Conversational'],
          ['Primary Goal', profile?.goal || 'Find new clients fast'],
          ['Payment Protection', profile?.protection || 'Not set'],
        ].map(([label, value], i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>{label}</span>
            <span style={{ fontSize: '13px', color: 'var(--text-primary)', maxWidth: '60%', textAlign: 'right' }}>{value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function ScanSpinner() {
  return <span style={{
    width: '14px', height: '14px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff', borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
    display: 'inline-block', marginRight: '8px',
  }} />
}

const styles = (theme) => ({
  root: {
    display: 'flex', minHeight: '100vh',
    background: 'var(--bg-primary)',
  },
  nav: {
    width: '64px', flexShrink: 0,
    background: theme === 'dark' ? '#111009' : '#1A1714',
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', padding: '16px 0',
    borderRight: '1px solid var(--border)',
    position: 'sticky', top: 0, height: '100vh',
  },
  navLogo: {
    width: '34px', height: '34px',
    background: 'var(--accent)', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '9px', fontSize: '16px', fontWeight: 700,
    marginBottom: '24px',
  },
  navItems: { display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 },
  navItem: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    padding: '10px 8px', borderRadius: '8px', gap: '4px',
    background: 'none', color: '#7A7470',
    transition: 'all 0.18s',
    width: '48px',
  },
  navItemActive: { background: '#2A2520', color: 'var(--accent)' },
  navIcon: { fontSize: '18px' },
  navLabel: { fontSize: '9px', fontWeight: 500, letterSpacing: '0.3px', textTransform: 'uppercase' },
  navBottom: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
  },
  themeBtn: {
    background: 'none', color: '#7A7470',
    fontSize: '16px', padding: '8px',
  },
  userAvatar: {
    width: '32px', height: '32px', borderRadius: '50%',
    background: 'var(--accent)', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '13px', fontWeight: 700,
  },
  main: {
    flex: 1, display: 'flex', minHeight: '100vh', overflow: 'hidden',
  },
  leftPanel: {
    width: '380px', flexShrink: 0,
    borderRight: '1px solid var(--border)',
    display: 'flex', flexDirection: 'column',
    height: '100vh', overflow: 'hidden',
  },
  panelHeader: {
    padding: '24px 20px 16px',
    borderBottom: '1px solid var(--border)',
  },
  panelTitle: {
    fontFamily: 'var(--font-display)', fontSize: '22px',
    fontWeight: 500, marginBottom: '4px', letterSpacing: '-0.4px',
  },
  panelSub: { fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.5 },
  searchForm: { padding: '16px 16px 0', borderBottom: '1px solid var(--border)', paddingBottom: '16px' },
  filterRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  field: { marginBottom: '12px' },
  label: { display: 'block', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.4px' },
  inputRow: { display: 'flex', gap: '8px' },
  input: {
    flex: 1, padding: '9px 12px',
    background: 'var(--bg-input)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', fontSize: '13px',
    color: 'var(--text-primary)', outline: 'none',
  },
  select: {
    width: '100%', padding: '9px 12px',
    background: 'var(--bg-input)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', fontSize: '13px',
    color: 'var(--text-primary)', outline: 'none',
  },
  scanBtn: {
    width: '100%', padding: '11px',
    background: 'var(--accent)', color: '#fff',
    fontWeight: 600, fontSize: '14px',
    borderRadius: 'var(--radius-sm)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 4px 14px rgba(191,122,34,0.25)',
    transition: 'all 0.2s',
  },
  resultsArea: { flex: 1, overflowY: 'auto', padding: '14px 12px' },
  resultsHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: '12px',
  },
  resultsCount: { fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' },
  noWebsiteCount: { fontSize: '13px', color: 'var(--red)' },
  batchBtn: {
    fontSize: '12px', fontWeight: 600,
    padding: '5px 12px', borderRadius: 'var(--radius-sm)',
    background: 'var(--accent-soft)', color: 'var(--accent-text)',
    border: '1px solid var(--accent)',
  },
  batchBar: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-sm)', padding: '8px 12px', marginBottom: '10px',
  },
  sendAllBtn: {
    fontSize: '12px', fontWeight: 600,
    padding: '6px 14px', borderRadius: 'var(--radius-sm)',
    background: '#25D366', color: '#fff',
  },
  sectionLabel: {
    fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)',
    textTransform: 'uppercase', letterSpacing: '0.5px',
    marginBottom: '8px',
  },
  checkbox: {
    position: 'absolute', top: '14px', right: '14px',
    zIndex: 2, width: '16px', height: '16px',
    accentColor: 'var(--accent)',
  },
  emptyState: {
    flex: 1, display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    padding: '48px 24px', color: 'var(--text-muted)',
  },
  emptyIcon: { fontSize: '32px', marginBottom: '12px', opacity: 0.3 },
  emptyText: { fontSize: '13px', textAlign: 'center', lineHeight: 1.5 },
  rightPanel: {
    flex: 1, height: '100vh', overflow: 'hidden', backgroundColor: 'var(--bg-secondary)',
  },
  sidebarOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: '400px',
    backgroundColor: 'var(--bg-card)',
    boxShadow: '-4px 0 24px rgba(0,0,0,0.1)',
    zIndex: 1000,
    overflowY: 'auto'
  },
  sidebarEmpty: {
    height: '100%', display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    color: 'var(--text-muted)', padding: '48px',
  },
  sidebarEmptyIcon: { fontSize: '40px', marginBottom: '16px', opacity: 0.2 },
  sidebarEmptyText: { fontSize: '14px', textAlign: 'center', lineHeight: 1.6, maxWidth: '220px' },
})

const ecoStyles = (theme) => ({
  root: { padding: '32px 40px', maxWidth: '900px', width: '100%', overflowY: 'auto', height: '100vh' },
  header: { marginBottom: '32px' },
  title: { fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 500, marginBottom: '8px', letterSpacing: '-0.5px' },
  sub: { fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.55 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' },
  card: {
    background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', padding: '24px',
  },
  cardTitle: { fontFamily: 'var(--font-display)', fontSize: '17px', fontWeight: 500, marginBottom: '8px' },
  cardDesc: { fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 },
})
