import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin, MessageCircle, Clock } from 'lucide-react'
import Container from '../ui/Container.jsx'
import { useSite } from '../../context/SiteContext.jsx'

const links = [
  { to: '/medicines', label: 'Medicines' }, { to: '/services', label: 'Services' }, { to: '/book', label: 'Book Now' },
  { to: '/about', label: 'About' }, { to: '/blog', label: 'Health Tips' }, { to: '/faq', label: 'FAQ' }, { to: '/contact', label: 'Contact' },
]

export default function Footer() {
  const { site, whatsappLink } = useSite()
  return (
    <footer className="mt-12 bg-brand-900 text-brand-100 sm:mt-24">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-3 lg:py-14">
        <div>
          <p className="font-display text-2xl font-semibold text-white">{site.name}</p>
          <p className="mt-2 text-brand-200">{site.tagline}</p>
          <p className="mt-4 max-w-sm text-sm text-brand-200">Pharmacy and clinic in Rajeev Nagar, Patna. Serving {site.areas}.</p>
          <p className="mt-3 max-w-sm text-xs text-brand-300">We are not an emergency service and do not provide diagnosis through this website.</p>
        </div>

        <nav aria-label="Footer">
          <p className="font-semibold text-white">Explore</p>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm sm:grid-cols-1">
            {links.map((l) => <li key={l.to}><Link to={l.to} className="inline-block py-0.5 hover:text-white">{l.label}</Link></li>)}
          </ul>
        </nav>

        <div className="sm:col-span-2 lg:col-span-1">
          <p className="font-semibold text-white">Visit or call us</p>
          <ul className="mt-3 space-y-3.5 text-sm">
            <li><a href={site.tel} className="flex items-center gap-2 hover:text-white"><Phone className="h-4 w-4 shrink-0" aria-hidden />{site.phone}</a></li>
            {site.tel2 && <li><a href={site.tel2} className="flex items-center gap-2 hover:text-white"><Phone className="h-4 w-4 shrink-0" aria-hidden />{site.phone2}</a></li>}
            <li><a href={whatsappLink()} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white"><MessageCircle className="h-4 w-4 shrink-0" aria-hidden />Chat on WhatsApp</a></li>
            <li><a href={`mailto:${site.email}`} className="flex items-center gap-2 break-all hover:text-white"><Mail className="h-4 w-4 shrink-0" aria-hidden />{site.email}</a></li>
            <li>
              <a href={site.mapLink} target="_blank" rel="noreferrer" className="flex items-start gap-2 hover:text-white">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>{site.address}<span className="block font-semibold text-white underline underline-offset-2">View on Google Maps</span></span>
              </a>
            </li>
            {site.hours.length > 0 && (
              <li className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>{site.hours.map((h) => <span key={h.d} className="block">{h.d}{h.t ? `: ${h.t}` : ''}</span>)}</span>
              </li>
            )}
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10 py-5 text-center text-xs text-brand-200">
        © {new Date().getFullYear()} {site.name}, Rajeev Nagar, Patna. · <Link to="/admin/login" className="underline hover:text-white">Staff login</Link>
      </div>
    </footer>
  )
}
