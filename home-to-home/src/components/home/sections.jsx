import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ShieldCheck, UserRoundCheck, CalendarCheck, ClipboardCheck, BadgeCheck, Wallet, MessageCircle,
  Phone, Mail, ArrowRight, Search, Pill, Stethoscope, HeartPulse, FlaskConical, MapPin,
} from 'lucide-react'
import Container from '../ui/Container.jsx'
import Button from '../ui/Button.jsx'
import Accordion from '../ui/Accordion.jsx'
import SectionHeading from '../ui/SectionHeading.jsx'
import PriceTag from '../ui/PriceTag.jsx'
import MapEmbed from '../ui/MapEmbed.jsx'
import { useSite } from '../../context/SiteContext.jsx'
import { useAsync } from '../../lib/useAsync.js'
import { getServices, getFaqs } from '../../lib/api.js'

const Section = ({ className = '', children }) => (
  <section className={`py-12 sm:py-20 ${className}`}><Container>{children}</Container></section>
)
const card = 'rounded-card border border-surface-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift'

/* ---------- Hero ---------- */
export function Hero() {
  const { site } = useSite()
  const [hasPhoto, setHasPhoto] = useState(true)
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-mist to-white">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-brand-100/60 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-mint-100/70 blur-3xl" />
      <Container className="relative grid items-center gap-16 py-12 sm:py-14 lg:grid-cols-[1.1fr_.9fr] lg:py-24">
        <div>
          <p className="animate-rise inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-brand-700 shadow-card">
            <MapPin className="h-4 w-4" aria-hidden /> {site.name} · Rajeev Nagar, Patna
          </p>
          <h1 className="mt-5 animate-rise" style={{ animationDelay: '80ms' }}>{site.heroTitle}</h1>
          <p className="mt-5 max-w-xl animate-rise text-lg text-ink-soft" style={{ animationDelay: '160ms' }}>{site.heroSubtitle}</p>
          <div className="mt-8 flex animate-rise flex-wrap gap-3" style={{ animationDelay: '240ms' }}>
            <Button to="/medicines" size="lg" className="w-full sm:w-auto">Check Medicines</Button>
            <Button to="/book" variant="secondary" size="lg" className="w-full sm:w-auto">Book a Service</Button>
          </div>
          <ul className="mt-8 flex animate-rise flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-ink-soft" style={{ animationDelay: '320ms' }}>
            {['Prices shown online', 'Live stock status', 'Call or WhatsApp anytime'].map((t) => (
              <li key={t} className="flex items-center gap-2"><BadgeCheck className="h-5 w-5 text-mint-500" aria-hidden />{t}</li>
            ))}
          </ul>
        </div>

        {/* Doorway arch. Put a real photo at public/images/hero.jpg and it replaces the illustration. */}
        <div className="relative mx-auto w-full max-w-xs animate-rise sm:max-w-md" style={{ animationDelay: '200ms' }}>
          <div aria-hidden className="absolute -right-5 -top-5 h-full w-full rounded-b-[2rem] rounded-t-full border-2 border-brand-200" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-b-[2rem] rounded-t-full bg-gradient-to-b from-brand-400 via-brand-600 to-brand-900 shadow-lift">
            <svg viewBox="0 0 320 400" className="absolute inset-0 h-full w-full" aria-hidden>
              <circle cx="160" cy="140" r="150" fill="#fff" opacity=".07" />
              <path d="M160 150 70 230h24v110h132V230h24z" fill="#fff" opacity=".96" />
              <path d="M136 340V278a24 24 0 0 1 48 0V340z" fill="#187e74" opacity=".35" />
              <path d="M160 184v32M144 200h32" stroke="#3d9a72" strokeWidth="9" strokeLinecap="round" />
              <rect x="40" y="340" width="240" height="6" rx="3" fill="#fff" opacity=".25" />
            </svg>
            {hasPhoto && <img src="/images/hero.jpg" alt={`${site.name}, Rajeev Nagar, Patna`} className="absolute inset-0 h-full w-full object-cover" onError={() => setHasPhoto(false)} />}
          </div>
          <div aria-hidden className="absolute -left-5 top-24 h-16 w-16 rounded-full border-8 border-white bg-mint-300 shadow-card" />
          <div className="absolute -right-2 top-28 rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink shadow-lift">Rajeev Nagar, Patna</div>
          <div className="absolute -bottom-6 -left-3 flex max-w-[16rem] items-start gap-3 rounded-card bg-white p-4 shadow-lift sm:-left-10 sm:max-w-xs">
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-mint-500" aria-hidden />
            <p className="text-sm"><strong className="block text-ink">Every request is reviewed</strong><span className="text-ink-soft">We confirm by phone or WhatsApp.</span></p>
          </div>
        </div>
      </Container>
    </section>
  )
}

/* ---------- Medicine search ---------- */
export function MedicineSearch() {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  const go = (e) => { e.preventDefault(); navigate(q.trim() ? `/medicines?q=${encodeURIComponent(q.trim())}` : '/medicines') }
  return (
    <section className="relative z-10 pt-10 sm:-mt-8 sm:pt-0">
      <Container>
        <form onSubmit={go} className="flex flex-col gap-3 rounded-card bg-white p-4 shadow-lift sm:flex-row sm:items-center sm:p-5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden />
            <input className="field pl-12" placeholder="Looking for a medicine? Type its name" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search medicines" />
          </div>
          <Button type="submit">Check availability</Button>
        </form>
      </Container>
    </section>
  )
}

/* ---------- Categories ---------- */
const cats = [
  { to: '/medicines', label: 'Medicines', text: 'Prices and stock status', icon: Pill },
  { to: '/services?category=Doctor', label: 'Doctor', text: 'Consultations and visits', icon: Stethoscope },
  { to: '/services?category=Home%20Nursing', label: 'Home Nursing', text: 'Injections, dressings, IV care', icon: HeartPulse },
  { to: '/services?category=Lab%20Tests', label: 'Lab Tests', text: 'Blood sample collection', icon: FlaskConical },
]
export function Categories() {
  return (
    <Section>
      <SectionHeading center title="What we can help you with" text="Pick a category to see prices and send a request." />
      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {cats.map(({ to, label, text, icon: Icon }) => (
          <Link key={label} to={to} className={`${card} group text-center`}>
            <span className="mx-auto grid h-20 w-16 place-items-end rounded-b-2xl rounded-t-full bg-brand-50 pb-4 text-brand-600 transition duration-300 group-hover:bg-brand-600 group-hover:text-white">
              <Icon className="h-7 w-7" aria-hidden />
            </span>
            <h3 className="mt-5 text-lg">{label}</h3>
            <p className="mt-1 text-sm text-ink-soft">{text}</p>
          </Link>
        ))}
      </div>
    </Section>
  )
}

/* ---------- Featured services (from the database) ---------- */
export function FeaturedServices() {
  const { data, loading } = useAsync(getServices, [])
  const items = (data || []).slice(0, 6)
  if (!loading && items.length === 0) return null
  return (
    <Section className="bg-surface-tint">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading title="Popular home healthcare services" text="See the price first, then send a request." />
        <Button to="/services" variant="secondary">View all services</Button>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? [0, 1, 2].map((i) => <div key={i} className="h-44 animate-pulse rounded-card bg-white" />)
          : items.map((s) => (
              <div key={s.id} className={`${card} group flex flex-col`}>
                <span className="badge self-start bg-brand-50 text-brand-700">{s.category}</span>
                <h3 className="mt-3 text-lg">{s.name}</h3>
                {s.description && <p className="mt-1 flex-1 text-sm text-ink-soft">{s.description}</p>}
                <div className="mt-4"><PriceTag price={s.price} mrp={s.mrp} /></div>
                <Button to={`/book?service=${s.id}`} size="sm" className="mt-4 self-start">Book This <ArrowRight className="h-4 w-4" aria-hidden /></Button>
              </div>
            ))}
      </div>
    </Section>
  )
}

/* ---------- Why choose ---------- */
const why = [
  { icon: Wallet, t: 'Clear prices', d: 'See medicine and service prices, and any discount, before you ask.' },
  { icon: ClipboardCheck, t: 'Request, then confirmation', d: 'We check availability first, so a confirmed visit is a real commitment.' },
  { icon: UserRoundCheck, t: 'Care from our own team', d: 'Doctors and nurses from the clinic visit you at home.' },
  { icon: MessageCircle, t: 'Easy to reach', d: 'Call or message us on WhatsApp whenever you have a question.' },
]
export function WhyChoose() {
  const { site } = useSite()
  return (
    <Section>
      <div className="grid gap-10 lg:grid-cols-3">
        <div><SectionHeading title={`Why choose ${site.name}?`} text="Healthcare that is simple to ask for and clear about what happens next." /></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          {why.map(({ icon: Icon, t, d }, i) => (
            <div key={t} className={card}>
              <span className={`grid h-12 w-12 place-items-center rounded-full ${i % 2 ? 'bg-mint-100 text-mint-600' : 'bg-brand-50 text-brand-600'}`}><Icon className="h-6 w-6" aria-hidden /></span>
              <h3 className="mt-4 text-lg">{t}</h3>
              <p className="mt-1 text-sm text-ink-soft">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}

/* ---------- How it works ---------- */
const steps = [
  { icon: Search, t: 'Choose a service', d: 'Browse services and see the price up front.' },
  { icon: CalendarCheck, t: 'Send your request', d: 'Add your preferred date, time and home address.' },
  { icon: ClipboardCheck, t: 'We confirm', d: 'Our team checks availability and calls or messages you.' },
  { icon: UserRoundCheck, t: 'Care at your door', d: 'Your professional visits at the confirmed time.' },
]
export function HowItWorks() {
  return (
    <Section className="bg-surface-tint">
      <SectionHeading center title="How home booking works" text="From request to doorstep in four simple steps." />
      <ol className="relative mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-10">
        <div aria-hidden className="absolute left-[12.5%] right-[12.5%] top-8 hidden border-t-2 border-dashed border-brand-200 md:block" />
        {steps.map(({ icon: Icon, t, d }, i) => (
          <li key={t} className="relative text-center">
            <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-full bg-white text-brand-600 shadow-card ring-4 ring-brand-100">
              <Icon className="h-7 w-7" aria-hidden />
              <span className="absolute -right-1 -top-1 grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">{i + 1}</span>
            </span>
            <h3 className="mt-5 text-lg">{t}</h3>
            <p className="mx-auto mt-1 max-w-[16rem] text-sm text-ink-soft">{d}</p>
          </li>
        ))}
      </ol>
      <div className="mt-10 text-center"><Button to="/book">Book a service</Button></div>
    </Section>
  )
}

/* ---------- Local area (helps people and Google find us) ---------- */
export function LocalArea() {
  const { site } = useSite()
  return (
    <Section>
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <div>
          <h2>Pharmacy and clinic near you in Rajeev Nagar, Patna</h2>
          <p className="mt-4 text-ink-soft">
            {site.name} is on {site.address}. We serve {site.areas}. Walk in for medicines and doctor consultations, check prices
            and stock on this website before you come, or send a request for nursing, lab sample collection and other care at your home.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href={site.directionsLink} target="_blank" rel="noreferrer">Get directions</Button>
            <Button to="/contact" variant="secondary">Contact us</Button>
          </div>
        </div>
        <MapEmbed />
      </div>
    </Section>
  )
}

/* ---------- FAQ (from the database) ---------- */
export function HomeFaq() {
  const { data } = useAsync(getFaqs, [])
  const items = (data || []).slice(0, 5).map((f) => ({ q: f.question, a: f.answer }))
  if (items.length === 0) return null
  return (
    <Section className="bg-surface-tint">
      <div className="mx-auto max-w-3xl">
        <SectionHeading center title="Frequently asked questions" />
        <div className="mt-8"><Accordion items={items} /></div>
        <p className="mt-6 text-center text-sm"><Link to="/faq" className="font-semibold text-brand-700 hover:underline">See all questions</Link></p>
      </div>
    </Section>
  )
}

/* ---------- Contact ---------- */
export function ContactSection() {
  const { site, whatsappLink } = useSite()
  const items = [
    { icon: Phone, label: 'Call us', value: site.phone, href: site.tel },
    { icon: MessageCircle, label: 'WhatsApp', value: 'Chat with our team', href: whatsappLink(), external: true },
    { icon: Mail, label: 'Email', value: site.email, href: `mailto:${site.email}` },
  ]
  return (
    <Section>
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 to-brand-900 p-8 text-white sm:p-14">
        <div aria-hidden className="absolute -right-8 -top-10 h-72 w-48 rounded-b-full border-2 border-white/10" />
        <div aria-hidden className="absolute right-24 -top-10 h-56 w-36 rounded-b-full bg-white/5" />
        <div className="relative">
          <h2 className="text-white">Need help? Talk to us.</h2>
          <p className="mt-3 max-w-xl text-brand-100">Ask about a medicine, a service or a booking. We are happy to help.</p>
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {items.map(({ icon: Icon, label, value, href, external }) => (
              <a key={label} href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})} className="flex items-center gap-4 rounded-card border border-white/15 bg-white/10 p-4 backdrop-blur transition hover:bg-white/20">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15"><Icon className="h-5 w-5" aria-hidden /></span>
                <span className="min-w-0"><span className="block text-sm text-brand-100">{label}</span><span className="break-words font-semibold">{value}</span></span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </Section>
  )
}
