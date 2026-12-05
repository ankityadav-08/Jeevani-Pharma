import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, HousePlus, LockKeyhole } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import SetupNotice from '../../components/ui/SetupNotice.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { supabaseReady } from '../../lib/supabase.js'
import { useSite } from '../../context/SiteContext.jsx'
import Seo from '../../components/ui/Seo.jsx'

export default function AdminLogin() {
  const { site } = useSite()
  const { session, isAdmin, loading, signIn, signOut } = useAuth()
  const navigate = useNavigate()
  const loc = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!loading && session && isAdmin) navigate(loc.state?.from?.startsWith('/admin') ? loc.state.from : '/admin', { replace: true })
  }, [loading, session, isAdmin, navigate, loc.state])

  const submit = async (e) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.')
    if (password.length < 6) return setError('Enter your password.')
    setError('')
    setBusy(true)
    const { error: err } = await signIn(email.trim(), password)
    setBusy(false)
    if (err) setError('Incorrect email or password.')
  }

  const notAdmin = !loading && session && !isAdmin

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-mist to-white px-4 py-10">
      <Seo title="Staff sign in" noindex />
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-control bg-brand-600 text-white"><HousePlus className="h-5 w-5" aria-hidden /></span>
          <span className="font-display text-lg font-semibold text-ink">{site.name}</span>
        </Link>

        <div className="rounded-card border border-surface-line bg-white p-6 shadow-card sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-600"><LockKeyhole className="h-5 w-5" aria-hidden /></span>
            <div>
              <h1 className="text-2xl sm:text-2xl lg:text-2xl">Staff sign in</h1>
              <p className="text-sm text-ink-soft">Admin access only</p>
            </div>
          </div>

          {!supabaseReady ? (
            <div className="mt-6"><SetupNotice /></div>
          ) : notAdmin ? (
            <div className="mt-6 space-y-4">
              <p className="rounded-control bg-alert-50 p-3 text-sm text-alert-700">This account does not have admin access.</p>
              <Button variant="secondary" className="w-full" onClick={signOut}>Sign out</Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-6 space-y-4">
              <div>
                <label className="field-label" htmlFor="a-email">Email</label>
                <input id="a-email" type="email" autoComplete="username" className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor="a-pass">Password</label>
                <div className="relative">
                  <input id="a-pass" type={show ? 'text' : 'password'} autoComplete="current-password" className="field pr-12" value={password} onChange={(e) => setPassword(e.target.value)} />
                  <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center text-ink-faint hover:text-ink" aria-label={show ? 'Hide password' : 'Show password'}>
                    {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
              {error && <p role="alert" className="field-error">{error}</p>}
              <Button type="submit" loading={busy || loading} className="w-full">Sign in</Button>
            </form>
          )}
        </div>
        <p className="mt-5 text-center text-sm"><Link to="/" className="font-semibold text-brand-700 hover:underline">Back to website</Link></p>
      </div>
    </div>
  )
}
