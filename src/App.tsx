import { useEffect } from 'react'
import { Auth } from './components/Auth'
import LandingPagePro from './components/LandingPagePro'
import Dashboard from './pages/Dashboard'
import { useAuthStore } from './store/authStore'

function App() {
  const { user, loading, initialize } = useAuthStore()
  const path = window.location.pathname

  useEffect(() => {
    initialize()
  }, [])

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Cairo, sans-serif'
      }}>
        <div style={{ fontSize: '18px', color: '#718096' }}>جاري التحميل...</div>
      </div>
    )
  }

  if (path === '/app') {
    if (!user) {
      return <Auth />
    }
    return <Dashboard />
  }

  return <LandingPagePro />
}

export default App
