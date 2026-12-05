import { useEffect, useMemo, useState } from 'react'
import { Search, Phone, MessageCircle, Trash2, Calendar, MapPin, RefreshCw } from 'lucide-react'
import Button from '../../components/ui/Button.jsx'
import { supabase } from '../../lib/supabase.js'
import { useSite } from '../../context/SiteContext.jsx'
import { money, longDate, toWa } from '../../lib/format.js'

const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled', 'rejected']
const TONE = {
  pending: 'bg-alert-50 text-alert-700', confirmed: 'bg-mint-100 text-mint-700', completed: 'bg-brand-50 text-brand-700',
  cancelled: 'bg-surface-tint text-ink-soft', rejected: 'bg-red-50 text-red-700',
}

export default function AdminBookings() {
  const { site } = useSite()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('pending')
  const [toast, setToast] = useState('')
  const flash = (m) => { setToast(m); setTimeout(() => setToast(''), 2500) }

  const load = async () => {
    setLoading(true)
    const { data, error: err } = await supabase.from('bookings').select('*').order('created_at', { ascending: false }).limit(500)
    if (err) setError(`Could not load bookings. ${err.message}`)
    else { setItems(data); setError('') }
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const patch = async (b, changes, okMsg) => {
    setItems((l) => l.map((x) => (x.id === b.id ? { ...x, ...changes } : x)))
    const { error: err } = await supabase.from('bookings').update(changes).eq('id', b.id)
    if (err) { flash('Could not save'); load() } else if (okMsg) flash(okMsg)
  }
  const remove = async (b) => {
    if (!window.confirm(`Delete booking ${b.booking_no}? This cannot be undone.`)) return
    const { error: err } = await supabase.from('bookings').delete().eq('id', b.id)
    if (err) return flash('Could not delete')
    setItems((l) => l.filter((x) => x.id !== b.id))
    flash('Booking deleted')
  }

  const counts = useMemo(() => {
    const c = { all: items.length }
    STATUSES.forEach((s) => { c[s] = items.filter((b) => b.status === s).length })
    return c
  }, [items])

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return items.filter((b) => (filter === 'all' || b.status === filter) &&
      (!s || [b.booking_no, b.customer_name, b.phone, b.service_name].some((v) => v?.toLowerCase().includes(s))))
  }, [items, q, filter])

  const msgFor = (b) => b.status === 'confirmed'
    ? `Hello ${b.customer_name}, your booking ${b.booking_no} for ${b.service_name} on ${longDate(b.preferred_date)} at ${b.preferred_time} is confirmed. - ${site.name}`
    : `Hello ${b.customer_name}, this is ${site.name} about your booking ${b.booking_no} for ${b.service_name} on ${longDate(b.preferred_date)} at ${b.preferred_time}.`

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl sm:text-4xl lg:text-4xl">Bookings</h1>
          <p className="mt-1 text-sm text-ink-soft">Requests sent from the website. Call or message the customer, then confirm.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={load}><RefreshCw className="h-4 w-4" aria-hidden />Refresh</Button>
      </div>

      <div className="relative mt-6">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden />
        <input className="field pl-12" placeholder="Search booking number, name, phone or service" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search bookings" />
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {['all', ...STATUSES].map((k) => (
          <button key={k} onClick={() => setFilter(k)} className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold capitalize ${filter === k ? 'border-brand-600 bg-brand-600 text-white' : 'border-surface-line bg-white text-ink-soft'}`}>
            {k} ({counts[k] ?? 0})
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mt-6 rounded-control bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <div className="mt-6 grid gap-3 md:grid-cols-2">{[0, 1].map((i) => <div key={i} className="h-56 animate-pulse rounded-card bg-white" />)}</div>
      ) : shown.length === 0 ? (
        <p className="mt-10 rounded-card border border-dashed border-brand-300 bg-white p-8 text-center text-ink-soft">No bookings here.</p>
      ) : (
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {shown.map((b) => (
            <div key={b.id} className="rounded-card border border-surface-line bg-white p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-all text-xs font-semibold text-ink-faint">{b.booking_no}</p>
                  <p className="text-lg font-semibold text-ink">{b.customer_name}</p>
                </div>
                <span className={`badge capitalize ${TONE[b.status]}`}>{b.status}</span>
              </div>

              <p className="mt-2 text-sm font-semibold text-ink">{b.service_name}{b.service_price != null && <span className="font-normal text-ink-soft"> · {money(b.service_price)}</span>}</p>
              <ul className="mt-2 space-y-1.5 text-sm text-ink-soft">
                <li className="flex items-center gap-2"><Calendar className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />{longDate(b.preferred_date)}, {b.preferred_time}</li>
                <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden /><span className="break-words">{b.address}</span></li>
                {b.notes && <li className="rounded-control bg-surface-tint p-2 text-xs">Note: {b.notes}</li>}
                {b.email && <li className="break-all text-xs">{b.email}</li>}
              </ul>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button size="sm" variant="secondary" href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}><Phone className="h-4 w-4" aria-hidden />{b.phone}</Button>
                <Button size="sm" variant="soft" href={`https://wa.me/${toWa(b.phone)}?text=${encodeURIComponent(msgFor(b))}`} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" aria-hidden />WhatsApp</Button>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-soft" htmlFor={`st-${b.id}`}>Status</label>
                  <select id={`st-${b.id}`} className="field py-2" value={b.status} onChange={(e) => patch(b, { status: e.target.value }, 'Status updated')}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-soft" htmlFor={`as-${b.id}`}>Assigned to</label>
                  <input id={`as-${b.id}`} key={`${b.id}-${b.assigned_to}`} className="field py-2" placeholder="Doctor / nurse name" defaultValue={b.assigned_to || ''}
                    onBlur={(e) => { const v = e.target.value.trim() || null; if (v !== (b.assigned_to || null)) patch(b, { assigned_to: v }, 'Saved') }} />
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                {b.status === 'pending' && <Button size="sm" className="flex-1" onClick={() => patch(b, { status: 'confirmed' }, 'Booking confirmed')}>Confirm</Button>}
                {b.status === 'pending' && <Button size="sm" variant="secondary" className="flex-1" onClick={() => patch(b, { status: 'rejected' }, 'Booking rejected')}>Reject</Button>}
                {b.status === 'confirmed' && <Button size="sm" className="flex-1" onClick={() => patch(b, { status: 'completed' }, 'Marked completed')}>Mark completed</Button>}
                <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50" onClick={() => remove(b)} aria-label={`Delete booking ${b.booking_no}`}><Trash2 className="h-4 w-4" aria-hidden /></Button>
              </div>
            </div>
          ))}
        </div>
      )}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white shadow-lift">{toast}</div>}
    </div>
  )
}
