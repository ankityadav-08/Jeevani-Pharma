import { useEffect, useMemo, useState } from 'react'
import { Search, Phone, MessageCircle } from 'lucide-react'
import Container from '../components/ui/Container.jsx'
import Button from '../components/ui/Button.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import SetupNotice from '../components/ui/SetupNotice.jsx'
import { supabase, supabaseReady } from '../lib/supabase.js'
import { useSite } from '../context/SiteContext.jsx'
import Seo from '../components/ui/Seo.jsx'
import { useSearchParams } from 'react-router-dom'

const money = (n) => `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
const STATUS = {
  in: ['In stock', 'bg-mint-100 text-mint-700'],
  low: ['Low stock', 'bg-alert-50 text-alert-700'],
  out: ['Out of stock', 'bg-red-50 text-red-700'],
}

export default function Medicines() {
  const { site, whatsappLink } = useSite()
  const telLink = site.tel
  const [params] = useSearchParams()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(supabaseReady)
  const [error, setError] = useState('')
  const [q, setQ] = useState(params.get('q') || '')
  const [cat, setCat] = useState('All')
  const [inStockOnly, setInStockOnly] = useState(false)

  useEffect(() => {
    if (!supabaseReady) return
    supabase.from('medicines_public').select('*').order('name').then(({ data, error: err }) => {
      if (err) setError('Could not load medicines. Please try again in a moment.')
      else setItems(data)
      setLoading(false)
    })
  }, [])

  const cats = useMemo(() => ['All', ...new Set(items.map((m) => m.category).filter(Boolean))], [items])
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return items.filter((m) =>
      (cat === 'All' || m.category === cat) &&
      (!inStockOnly || m.stock_status !== 'out') &&
      (!s || [m.name, m.generic_name, m.manufacturer].some((v) => v?.toLowerCase().includes(s)))
    )
  }, [items, q, cat, inStockOnly])

  return (
    <>
      <Seo title="Medicines in Rajeev Nagar, Patna" description={`Check medicine prices and availability at ${site.name}, ${site.address}. Search by name or salt, then call or WhatsApp us.`} />
      <PageHeader title="Medicines" text={`Check prices and availability at ${site.name}, Rajeev Nagar, Patna.`} />
      <Container className="py-8 sm:py-12">
        {!supabaseReady && <SetupNotice>Medicines will appear here once the database is connected.</SetupNotice>}
        {error && <p role="alert" className="rounded-control bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        {supabaseReady && (
          <>
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden />
              <input className="field pl-12" placeholder="Search medicine name or salt" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search medicines" />
            </div>
            <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
              {cats.map((c) => (
                <button key={c} onClick={() => setCat(c)} className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold ${cat === c ? 'border-brand-600 bg-brand-600 text-white' : 'border-surface-line bg-white text-ink-soft'}`}>{c}</button>
              ))}
            </div>
            <label className="mt-3 flex items-center gap-3 text-sm font-semibold text-ink-soft">
              <input type="checkbox" className="h-5 w-5 accent-brand-600" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
              Show only available medicines
            </label>

            {loading ? (
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="h-44 animate-pulse rounded-card bg-surface-tint" />)}</div>
            ) : shown.length === 0 ? (
              <p className="mt-8 rounded-card border border-dashed border-brand-300 p-8 text-center text-ink-soft">
                {items.length === 0 ? 'No medicines are listed yet. Please call or message us to ask about a medicine.' : 'No medicines match your search.'}
              </p>
            ) : (
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map((m) => {
                  const [label, tone] = STATUS[m.stock_status]
                  const off = m.mrp && Number(m.mrp) > Number(m.price) ? Math.round((1 - m.price / m.mrp) * 100) : 0
                  const ask = `Hello ${site.name}, is ${m.name}${m.strength ? ' ' + m.strength : ''} available?`
                  return (
                    <div key={m.id} className="flex flex-col rounded-card border border-surface-line bg-white p-5 transition hover:shadow-card">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-lg">{m.name}</h3>
                          <p className="text-sm text-ink-soft">{[m.strength, m.form].filter(Boolean).join(' · ')}</p>
                          {(m.generic_name || m.manufacturer) && <p className="mt-0.5 text-xs text-ink-faint">{[m.generic_name, m.manufacturer].filter(Boolean).join(' · ')}</p>}
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-lg font-bold text-ink">{money(m.price)}</p>
                          {off > 0 && <p className="text-xs"><span className="text-ink-faint line-through">{money(m.mrp)}</span> <span className="font-semibold text-mint-600">{off}% off</span></p>}
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className={`badge ${tone}`}>{label}</span>
                        {m.requires_prescription && <span className="badge bg-brand-50 text-brand-700">Prescription needed</span>}
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <Button size="sm" href={whatsappLink(ask)} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" aria-hidden />WhatsApp</Button>
                        <Button size="sm" variant="secondary" href={telLink}><Phone className="h-4 w-4" aria-hidden />Call</Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
            <p className="mt-8 text-sm text-ink-soft">
              Prices and stock can change during the day, so please confirm by call or WhatsApp. Prescription medicines are given only against a valid prescription from a registered doctor.
            </p>
          </>
        )}
      </Container>
    </>
  )
}
