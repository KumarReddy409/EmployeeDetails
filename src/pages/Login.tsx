import { type FormEvent, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useDispatch } from 'react-redux'
import { setUser } from '../store/authSlice'
import { Toaster, toast } from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login'|'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user
      if (u) {
        dispatch(setUser({ uid: u.id, displayName: u.user_metadata?.name ?? null, email: u.email, photoURL: u.user_metadata?.avatar_url ?? null }))
        navigate('/')
      } else {
        dispatch(setUser(null))
      }
    })
    return () => { sub.subscription.unsubscribe() }
  }, [dispatch, navigate])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      // Local admin login (env-based)
      const adminEmail = import.meta.env.VITE_ADMIN_EMAIL as string | undefined
      const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD as string | undefined
      if (adminEmail && adminPassword && email === adminEmail && password === adminPassword) {
        dispatch(setUser({ uid: 'local-admin', displayName: 'Admin', email, photoURL: null as string | null, role: 'Admin' }))
        setLoading(false)
        toast.success('Logged in as Admin')
        navigate('/')
        return
      }
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        toast.success('Logged in')
        navigate('/')
      } else {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        toast.success('Account created')
        navigate('/')
      }
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Google auth disabled for local env login

  return (
    <div className="min-h-dvh flex items-center justify-center p-6">
      <Toaster position="top-right" />
      <form onSubmit={onSubmit} className="w-full max-w-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 space-y-4 shadow">
        <h1 className="text-xl font-semibold">{mode === 'login' ? 'Login' : 'Sign Up'}</h1>
        <div>
          <label className="block text-sm mb-1">Email</label>
          <input value={email} onChange={e=>setEmail(e.target.value)} type="email" required className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-transparent" />
        </div>
        <div>
          <label className="block text-sm mb-1">Password</label>
          <input value={password} onChange={e=>setPassword(e.target.value)} type="password" required className="w-full px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-transparent" />
        </div>
        <button disabled={loading} className="btn btn-primary w-100">{loading ? 'Please wait...' : (mode==='login'?'Login':'Create account')}</button>
        <div className="text-sm text-center">
          {mode==='login' ? (
            <span>New here? <button type="button" className="underline" onClick={()=>setMode('signup')}>Create an account</button></span>
          ): (
            <span>Have an account? <button type="button" className="underline" onClick={()=>setMode('login')}>Login</button></span>
          )}
        </div>
      </form>
    </div>
  )
}

