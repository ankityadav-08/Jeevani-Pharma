import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { HousePlus, LogOut, ExternalLink } from 'lucide-react'
import Container from '../../components/ui/Container.jsx'
import Seo from '../../components/ui/Seo.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useSite } from '../../context/SiteContext.jsx'
import { supabase } from '../../lib/supabase.js'

const tabs = [
  { to: '/admin', label: 'Bookings', end: true, badge: true },
  { to: '/admin/medicines', label: 'Medicines' },
  { to: '/admin/services', label: 'Services' },
  { to: '/admin/faqs', label: 'FAQs' },
  { to: '/admin/blog', label: 'Health tips' },
  { to: '/admin/settings', label: 'Settings' },
]

export default function AdminLayout() {
  const { session, signOut } = useAuth()
  const { site } = useSite()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [pending, setPending] = useState(0)
  const out = async () => { await signOut(); navigate('/admin/login', { replace: true }) }

  useEffect(() => {
    supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'pending').then(({ count }) => setPending(count || 0))
  }, [pathname])

  return (
    <div className="min-h-screen bg-surface-tint">
      <Seo title="Admin" noindex />
      <header className="sticky top-0 z-30 border-b border-surface-line bg-white">
        <Container className="flex h-14 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-control bg-brand-600 text-white"><HousePlus className="h-4 w-4" aria-hidden /></span>
            <span className="truncate text-sm font-semibold text-ink">{site.name} <span className="text-ink-faint">· Admin</span></span>
          </div>
          <div className="flex items-center gap-1">
            <span className="mr-2 hidden max-w-[12rem] truncate text-sm text-ink-faint md:block">{session?.user?.email}</span>
            <Link to="/" className="grid h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-brand-50 sm:w-auto sm:gap-1.5 sm:px-3 sm:text-sm sm:font-semibold" aria-label="View website">
              <ExternalLink className="h-4 w-4" aria-hidden /><span className="hidden sm:inline">View site</span>
            </Link>
            <button onClick={out} className="grid h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-brand-50 sm:w-auto sm:gap-1.5 sm:px-3 sm:text-sm sm:font-semibold" aria-label="Sign out">
              <LogOut className="h-4 w-4" aria-hidden /><span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </Container>
        <Container>
          <nav className="flex gap-1 overflow-x-auto pb-2" aria-label="Admin sections">
            {tabs.map((t) => (
              <NavLink key={t.to} to={t.to} end={t.end}
                className={({ isActive }) => `flex items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${isActive ? 'bg-brand-600 text-white' : 'text-ink-soft hover:bg-brand-50'}`}>
                {t.label}
                {t.badge && pending > 0 && <span className="grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-alert-500 px-1 text-xs font-bold text-white">{pending}</span>}
              </NavLink>
            ))}
          </nav>
        </Container>
      </header>
      <main><Container className="py-6 sm:py-10"><Outlet /></Container></main>
    </div>
  )
}
