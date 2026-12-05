import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, MessageCircle, ArrowRight } from 'lucide-react'
import Container from '../components/ui/Container.jsx'
import Button from '../components/ui/Button.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import PriceTag from '../components/ui/PriceTag.jsx'
import Seo from '../components/ui/Seo.jsx'
import { useSite } from '../context/SiteContext.jsx'
import { useAsync } from '../lib/useAsync.js'
import { getServices } from '../lib/api.js'
import { SERVICE_CATEGORIES } from '../config/defaults.js'

export default function Services() {
  const { site, whatsappLink } = useSite()
  const [params, setParams] = useSearchParams()
  const { data, loading, error } = useAsync(getServices, [])
  const [q, setQ] = useState('')
  const cat = params.get('category') || 'All'
  const items = data || []
  const cats = ['All', ...SERVICE_CATEGORIES.filter((c) => items.some((i) => i.category === c))]
  const s = q.trim().toLowerCase()
  const shown = items.filter((i) => (cat === 'All' || i.category === cat) && (!s || `${i.name} ${i.description || ''}`.toLowerCase().includes(s)))

  return (
    <>
      <Seo
        title="Home Nursing, Doctor and Lab Services in Rajeev Nagar, Patna"
        description={`Home healthcare services from ${site.name}, Rajeev Nagar, Patna: nursing, doctor consultation and lab sample collection. See prices and send a request.`}
      />
      <PageHeader title="Our Home Healthcare Services" text="Explore our services, compare transparent prices and request an appointment. We confirm every request by phone or WhatsApp." />
      <Container className="py-8 sm:py-12">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input className="field pl-12" placeholder="Search services" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search services" />
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {cats.map((c) => (
            <button key={c} onClick={() => setParams(c === 'All' ? {} : { category: c })}
              className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold ${cat === c ? 'border-brand-600 bg-brand-600 text-white' : 'border-surface-line bg-white text-ink-soft'}`}>{c}</button>
          ))}
        </div>

        {error && <p role="alert" className="mt-6 rounded-control bg-red-50 p-3 text-sm text-red-700">Could not load services. Please try again in a moment.</p>}

        {loading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-52 animate-pulse rounded-card bg-surface-tint" />)}</div>
        ) : shown.length === 0 ? (
          <p className="mt-8 rounded-card border border-dashed border-brand-300 p-8 text-center text-ink-soft">
            {items.length === 0 ? 'Our service list is being updated. Please call or message us to ask about a service.' : 'No services match your search.'}
          </p>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((i) => (
              <div key={i.id} className="flex flex-col rounded-card border border-surface-line bg-white p-5 transition hover:shadow-card">
                <span className="badge self-start bg-brand-50 text-brand-700">{i.category}</span>
                <h3 className="mt-3 text-lg">{i.name}</h3>
                {i.description && <p className="mt-1 flex-1 text-sm text-ink-soft">{i.description}</p>}
                <div className="mt-4"><PriceTag price={i.price} mrp={i.mrp} /></div>
                <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
                  <Button to={`/book?service=${i.id}`} size="sm">Book This <ArrowRight className="h-4 w-4" aria-hidden /></Button>
                  <Button size="sm" variant="secondary" href={whatsappLink(`Hello ${site.name}, I would like to know about ${i.name}.`)} target="_blank" rel="noreferrer" aria-label={`Ask about ${i.name} on WhatsApp`}><MessageCircle className="h-4 w-4" aria-hidden /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Container>
    </>
  )
}
