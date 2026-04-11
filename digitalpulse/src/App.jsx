import { useState, useEffect } from 'react'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Onboarding from './pages/Onboarding.jsx'
import Dashboard from './pages/Dashboard.jsx'

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('dp-theme') || 'dark')
  const [page, setPage] = useState('landing')
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('dp-theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

  const handleLogin = (userData) => {
    setUser(userData)
    setPage('onboarding')
  }

  const handleOnboardingComplete = (profileData) => {
    setProfile(profileData)
    setPage('dashboard')
  }

  return (
    <>
      {page === 'landing' && (
        <Landing theme={theme} toggleTheme={toggleTheme} onGetStarted={() => setPage('login')} />
      )}
      {page === 'login' && (
        <Login theme={theme} toggleTheme={toggleTheme} onLogin={handleLogin} onBack={() => setPage('landing')} />
      )}
      {page === 'onboarding' && (
        <Onboarding theme={theme} user={user} onComplete={handleOnboardingComplete} />
      )}
      {page === 'dashboard' && (
        <Dashboard theme={theme} toggleTheme={toggleTheme} user={user} profile={profile} />
      )}
    </>
  )
}
