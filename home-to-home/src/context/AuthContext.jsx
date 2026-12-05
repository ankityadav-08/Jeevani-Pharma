import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(Boolean(supabase))
  const lastId = useRef(null)

  useEffect(() => {
    if (!supabase) return
    let alive = true

    const checkAdmin = async (s) => {
      let ok = false
      if (s) {
        const { data, error } = await supabase.rpc('is_admin')
        ok = !error && data === true
      }
      if (alive) { setIsAdmin(ok); setLoading(false) }
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return
      lastId.current = data.session?.user?.id ?? null
      setSession(data.session)
      checkAdmin(data.session)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      const id = s?.user?.id ?? null
      if (id === lastId.current) return // token refresh etc.: nothing to re-check
      lastId.current = id
      setLoading(true)
      setTimeout(() => checkAdmin(s), 0)
    })

    return () => { alive = false; sub.subscription.unsubscribe() }
  }, [])

  const signIn = (email, password) =>
    supabase ? supabase.auth.signInWithPassword({ email, password }) : Promise.resolve({ error: new Error('Not configured') })
  const signOut = () => (supabase ? supabase.auth.signOut() : Promise.resolve())

  return (
    <AuthContext.Provider value={{ session, isAdmin, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}
