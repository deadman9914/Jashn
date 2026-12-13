import { useCallback, useEffect, useState } from 'react'
import { configured, supabase } from './lib/supabase'
import { checkAdmin, fetchProfile, myEnquiries } from './lib/data'
import { go, useRoute, useTheme } from './lib/nav'
import { ToastProvider } from './components/Toast.jsx'
import Icon from './components/Icon.jsx'
import Login from './components/Login.jsx'
import Discover from './components/Discover.jsx'
import VendorPage from './components/VendorPage.jsx'
import Saved from './components/Saved.jsx'
import Enquiries from './components/Enquiries.jsx'
import Business from './components/Business.jsx'
import Events from './components/Events.jsx'
import EventPage from './components/EventPage.jsx'
import Admin from './components/Admin.jsx'
import Profile from './components/Profile.jsx'
import PublicInvite from './components/PublicInvite.jsx'

export default function App() {
  const q = new URLSearchParams(window.location.search)
  const guest = q.get('i'), open = q.get('o')
  let body
  if (!configured) body = <Setup />
  else if (guest || open) body = <PublicInvite guestToken={guest} openToken={open} />
  else body = <Authed />
  return <ToastProvider>{body}</ToastProvider>
}

function Setup() {
  return (
    <div className="auth"><div className="card auth-card">
      <h1>Setup needed</h1>
      <p>Copy <code>.env.example</code> to <code>.env</code>, add your Supabase URL and anon key, then restart <code>npm run dev</code>. On Netlify, add the same two values under Environment variables and deploy again.</p>
    </div></div>
  )
}

const Splash = () => <div className="auth"><div className="mu">Loading…</div></div>

function Authed() {
  const [session, setSession] = useState(undefined)
  const [recovery, setRecovery] = useState(false)
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      // Defer so Supabase is never called from inside its own callback
      setTimeout(() => { if (event === 'PASSWORD_RECOVERY') setRecovery(true); setSession(s) }, 0)
    })
    return () => data.subscription.unsubscribe()
  }, [])
  if (session === undefined) return <Splash />
  if (recovery) return <Login recovery onRecovered={() => setRecovery(false)} />
  if (!session) return <Login />
  return <Shell user={session.user} />
}

function Shell({ user }) {
  const route = useRoute()
  const [theme, toggleTheme] = useTheme()
  const [isAdmin, setIsAdmin] = useState(false)
  const [name, setName] = useState('')
  const [enq, setEnq] = useState([])
  const loadEnq = useCallback(() => myEnquiries().then(setEnq).catch(() => {}), [])

  useEffect(() => {
    checkAdmin().then(setIsAdmin).catch(() => {})
    fetchProfile(user.id).then((p) => setName(p.name)).catch(() => {})
    loadEnq()
    const t = setInterval(loadEnq, 60000)
    try { const it = localStorage.getItem('jashn-intent'); if (it) { localStorage.removeItem('jashn-intent'); if (it === 'vendor') go('business') } } catch { /* ignore */ }
    return () => clearInterval(t)
  }, [user.id, loadEnq])

  const waiting = enq.filter((e) => e.as_vendor && e.status === 'new').length
  const NAV = [
    { path: 'discover', label: 'Discover', icon: 'discover' },
    { path: 'events', label: 'Events', icon: 'events' },
    { path: 'enquiries', label: 'Enquiries', icon: 'chat', badge: waiting },
    { path: 'saved', label: 'Saved', icon: 'heart' },
    { path: 'business', label: 'Business', icon: 'business' },
    ...(isAdmin ? [{ path: 'admin', label: 'Admin', icon: 'admin' }] : []),
    { path: 'profile', label: 'Me', icon: 'user' },
  ]
  const active = { vendor: 'discover', event: 'events', enquiry: 'enquiries' }[route.page] || route.page

  let body
  switch (route.page) {
    case 'vendor': body = <VendorPage key={route.id} id={route.id} user={user} />; break
    case 'saved': body = <Saved />; break
    case 'events': body = <Events />; break
    case 'event': body = <EventPage key={route.id} id={route.id} tab={route.tab} user={user} />; break
    case 'enquiries': case 'enquiry': body = <Enquiries openId={route.page === 'enquiry' ? route.id : null} enq={enq} reload={loadEnq} />; break
    case 'business': body = <Business user={user} />; break
    case 'admin': body = isAdmin ? <Admin /> : <Discover />; break
    case 'profile': body = <Profile user={user} name={name} setName={setName} theme={theme} toggleTheme={toggleTheme} />; break
    default: body = <Discover />
  }

  return (
    <div className="app">
      <header className="top">
        <button className="brand" onClick={() => go('discover')}><span className="logo">✦</span><b>Jashn</b></button>
        <nav className="topnav" aria-label="Main">
          {NAV.map((n) => (
            <button key={n.path} className={active === n.path ? 'on' : ''} onClick={() => go(n.path)}>
              <Icon name={n.icon} size={18} /><span>{n.label}</span>{n.badge > 0 && <i className="badge">{n.badge}</i>}
            </button>
          ))}
        </nav>
        <button className="ico-btn" onClick={toggleTheme} aria-label="Switch light and dark"><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} /></button>
      </header>
      <main>{body}</main>
      <nav className="tabs" aria-label="Main">
        {NAV.map((n) => (
          <button key={n.path} className={active === n.path ? 'on' : ''} onClick={() => go(n.path)}>
            <Icon name={n.icon} size={22} /><span>{n.label}</span>{n.badge > 0 && <i className="badge">{n.badge}</i>}
          </button>
        ))}
      </nav>
    </div>
  )
}
