import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X, HousePlus, Phone } from 'lucide-react'
import Container from '../ui/Container.jsx'
import Button from '../ui/Button.jsx'
import { useSite } from '../../context/SiteContext.jsx'

const links = [
  { to: '/', label: 'Home' },
  { to: '/medicines', label: 'Medicines' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/blog', label: 'Health Tips' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const { site } = useSite()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])

  const desk = ({ isActive }) =>
    `rounded-control px-3 py-2 text-sm font-semibold transition-colors ${isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:text-brand-700'}`
  const mob = ({ isActive }) =>
    `rounded-control px-3 py-3 text-base font-semibold ${isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-soft'}`

  return (
    <header className="sticky top-0 z-40 border-b border-surface-line bg-white/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-3">
        <Link to="/" className="flex min-w-0 items-center gap-2" aria-label={`${site.name} home`}>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-control bg-brand-600 text-white"><HousePlus className="h-5 w-5" aria-hidden /></span>
          <span className="truncate font-display text-[0.95rem] font-semibold leading-tight text-ink min-[400px]:text-base sm:text-lg">{site.name}</span>
        </Link>

        <nav className="hidden items-center lg:flex" aria-label="Main">
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.to === '/'} className={desk}>{l.label}</NavLink>)}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <a href={site.tel} className="flex items-center gap-1.5 px-2 text-sm font-semibold text-brand-700"><Phone className="h-4 w-4" aria-hidden />{site.phone}</a>
          <Button to="/book" size="sm">Book Now</Button>
        </div>

        <button className="grid h-11 w-11 shrink-0 place-items-center rounded-control text-ink lg:hidden" onClick={() => setOpen((v) => !v)}
          aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <X /> : <Menu />}
        </button>
      </Container>

      {open && (
        <div id="mobile-menu" className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-surface-line bg-white lg:hidden">
          <Container className="flex flex-col gap-1 py-4">
            {links.map((l) => <NavLink key={l.to} to={l.to} end={l.to === '/'} className={mob}>{l.label}</NavLink>)}
            <Button to="/book" className="mt-3">Book Now</Button>
            <div className="mt-3 grid gap-1 border-t border-surface-line pt-4 text-sm font-semibold text-brand-700">
              <a href={site.tel} className="flex items-center gap-2 py-2"><Phone className="h-4 w-4" aria-hidden />{site.phone}</a>
              {site.tel2 && <a href={site.tel2} className="flex items-center gap-2 py-2"><Phone className="h-4 w-4" aria-hidden />{site.phone2}</a>}
            </div>
          </Container>
        </div>
      )}
    </header>
  )
}
