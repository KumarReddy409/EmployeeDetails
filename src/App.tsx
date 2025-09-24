import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { RootState } from './store'
import { setUser, setLoading } from './store/authSlice'
import { supabase } from './lib/supabase'
import Login from './pages/Login'
import EmployeesPage from './pages/Employees'
import TasksPage from './pages/Tasks'
import LeavesPage from './pages/Leaves'
import GlobalDashboard from './pages/Dashboard'
import AnalyticsPage from './pages/Analytics'
import OverdueWatcher from './components/OverdueWatcher'
import ProtectedRoute from './components/ProtectedRoute'

function Layout({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('theme')
      if (saved === 'dark') return true
      if (saved === 'light') return false
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
    } catch {
      return false
    }
  })
  const [navOpen, setNavOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { user } = useSelector((s: RootState) => s.auth)
  const dispatch = useDispatch()
  const location = useLocation()
  const isLogin = location.pathname === '/login'
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    // Sync Bootstrap theme variable for better built-in theming
    document.documentElement.setAttribute('data-bs-theme', dark ? 'dark' : 'light')
    try { localStorage.setItem('theme', dark ? 'dark' : 'light') } catch {}
  }, [dark])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  const isActive = (path: string) => location.pathname === path
  const linkBase = "inline-block px-3 py-1.5 rounded fw-medium text-decoration-none text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
  const handleSignOut = () => {
    if (user?.uid === 'local-admin') {
      // local-only sign out
      dispatch({ type: 'auth/signOutLocal' })
    } else {
      supabase.auth.signOut()
    }
  }
  return (
    <div className="min-h-dvh flex flex-col">
      {!isLogin && (
        <header className={`sticky top-0 z-20 w-full border-b border-gray-200 dark:border-gray-800 backdrop-blur bg-white/70 dark:bg-gray-900/60 animate-slide-up transition-shadow ${scrolled ? 'shadow-sm' : ''}`}>
          <div className="mx-auto max-w-7xl px-4 py-3 d-flex align-items-center gap-2 container">
            <button aria-label="Toggle navigation" className="btn btn-outline-secondary d-md-none me-1" onClick={() => setNavOpen(v => !v)}>
              {navOpen ? 'Close' : 'Menu'}
            </button>
            <div className="fw-semibold text-violet-700 dark:text-violet-300">Employee Manager</div>
            <nav className="d-none d-md-flex align-items-center gap-2 text-sm overflow-x-auto whitespace-nowrap [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ms-2">
              <Link to="/" className={`${linkBase} ${isActive('/') ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : ''}`}>Dashboard</Link>
              <Link to="/employees" className={`${linkBase} ${isActive('/employees') ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : ''}`}>Employees</Link>
              <Link to="/tasks" className={`${linkBase} ${isActive('/tasks') ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : ''}`}>Tasks</Link>
              <Link to="/leaves" className={`${linkBase} ${isActive('/leaves') ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : ''}`}>Leaves</Link>
              <Link to="/analytics" className={`${linkBase} ${isActive('/analytics') ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : ''}`}>Analytics</Link>
            </nav>
            <div className="ms-auto d-flex align-items-center gap-2">
              <button className="btn btn-primary" onClick={() => setDark(v => !v)}>
                {dark ? 'Light' : 'Dark'}
              </button>
              <div className="d-none d-sm-block small text-gray-500 text-truncate" style={{ maxWidth: 160 }}>{user?.email ?? 'Guest'}</div>
              {user ? (
                <button className="btn btn-outline-secondary" onClick={handleSignOut}>Sign out</button>
              ) : (
                <Link to="/login" className="btn btn-outline-secondary">Sign in</Link>
              )}
            </div>
          </div>
          {navOpen && (
            <div className="container d-md-none py-2 border-top" style={{ borderColor: 'var(--bs-border-color)' }}>
              <div className="d-flex flex-column gap-1">
                <Link onClick={()=>setNavOpen(false)} to="/" className={`${linkBase} ${isActive('/') ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : ''}`}>Dashboard</Link>
                <Link onClick={()=>setNavOpen(false)} to="/employees" className={`${linkBase} ${isActive('/employees') ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : ''}`}>Employees</Link>
                <Link onClick={()=>setNavOpen(false)} to="/tasks" className={`${linkBase} ${isActive('/tasks') ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : ''}`}>Tasks</Link>
                <Link onClick={()=>setNavOpen(false)} to="/leaves" className={`${linkBase} ${isActive('/leaves') ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : ''}`}>Leaves</Link>
                <Link onClick={()=>setNavOpen(false)} to="/analytics" className={`${linkBase} ${isActive('/analytics') ? 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' : ''}`}>Analytics</Link>
              </div>
            </div>
          )}
        </header>
      )}
      <main className="flex-1 p-4 md:p-6 animate-fade-in">
        {children}
      </main>
    </div>
  )
}

function Placeholder({ title }: { title: string }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{title}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => (
          <div key={i} className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800 shadow-sm">
            <div className="text-sm text-gray-500">KPI {i}</div>
            <div className="mt-2 h-3 w-full bg-gray-100 dark:bg-gray-700 rounded">
              <div className="h-3 bg-violet-500 rounded" style={{ width: `${25*i}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800 shadow-sm h-72 flex items-center justify-center">
        Charts and tables will appear here.
      </div>
    </div>
  )
}

export default function App() {
  const dispatch = useDispatch()
  useEffect(() => {
    dispatch(setLoading(true))
    // Hydrate from localStorage first (supports local-admin without Supabase session)
    try {
      const raw = localStorage.getItem('auth_user')
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && parsed.uid) dispatch(setUser(parsed))
      }
    } catch {}
    // Then check Supabase session (will override if present / clear if not)
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user
      if (u) dispatch(setUser({ uid: u.id, displayName: (u.user_metadata?.name ?? null) || null, email: u.email, photoURL: (u.user_metadata?.avatar_url ?? null) || null }))
      else dispatch(setUser(null))
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user
      if (u) dispatch(setUser({ uid: u.id, displayName: (u.user_metadata?.name ?? null) || null, email: u.email, photoURL: (u.user_metadata?.avatar_url ?? null) || null }))
      else dispatch(setUser(null))
    })
    return () => { sub.subscription.unsubscribe() }
  }, [dispatch])
  return (
    <BrowserRouter>
      <Layout>
        <OverdueWatcher />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><GlobalDashboard /></ProtectedRoute>} />
          <Route path="/employees" element={<ProtectedRoute><EmployeesPage /></ProtectedRoute>} />
          <Route path="/tasks" element={<ProtectedRoute><TasksPage /></ProtectedRoute>} />
          <Route path="/leaves" element={<ProtectedRoute><LeavesPage /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
