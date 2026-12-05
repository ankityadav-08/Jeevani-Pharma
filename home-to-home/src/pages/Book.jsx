import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, MessageCircle, Phone, ClipboardCheck } from 'lucide-react'
import Container from '../components/ui/Container.jsx'
import Button from '../components/ui/Button.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import PriceTag from '../components/ui/PriceTag.jsx'
import SetupNotice from '../components/ui/SetupNotice.jsx'
import Seo from '../components/ui/Seo.jsx'
import { useSite } from '../context/SiteContext.jsx'
import { useAsync } from '../lib/useAsync.js'
import { getServices } from '../lib/api.js'
import { supabase, supabaseReady } from '../lib/supabase.js'
import { longDate, to12h, todayLocal } from '../lib/format.js'

const EMPTY = { service: '', name: '', phone: '', email: '', date: '', time: '', address: '', notes: '', website: '' }

function validate(f) {
  const e = {}
  if (f.name.trim().length < 2) e.name = 'Enter your name.'
  if (!/^\+?[0-9][0-9 -]{7,14}$/.test(f.phone.trim())) e.phone = 'Enter a valid phone number.'
  if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Enter a valid email or leave it empty.'
  if (!f.date) e.date = 'Choose a date.'
  else if (f.date < todayLocal()) e.date = 'Choose today or a later date.'
  if (!f.time) e.time = 'Choose a time.'
  if (f.address.trim().length < 10) e.address = 'Enter your full home address.'
  if (f.notes.length > 500) e.notes = 'Keep notes under 500 characters.'
  return e
}

const Field = ({ label, id, error, children }) => (
  <div><label className="field-label" htmlFor={id}>{label}</label>{children}{error && <p className="field-error">{error}</p>}</div>
)

export default function Book() {
  const { site, whatsappLink } = useSite()
  const [params] = useSearchParams()
  const { data } = useAsync(getServices, [])
  const services = data || []
  const [f, setF] = useState({ ...EMPTY, service: params.get('service') || '' })
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const [serverError, setServerError] = useState('')
  const [done, setDone] = useState(null)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const chosen = services.find((s) => s.id === f.service)

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    const er = validate(f)
    setErr(er)
    setServerError('')
    if (Object.keys(er).length) return
    if (f.website) { setDone({ no: 'JPC-PENDING', service: '', date: f.date, time: '', name: f.name }); return } // spam trap
    setBusy(true)
    const { data: no, error } = await supabase.rpc('submit_booking', {
      p_service: f.service || null, p_name: f.name.trim(), p_phone: f.phone.trim(), p_email: f.email.trim() || null,
      p_date: f.date, p_time: to12h(f.time), p_address: f.address.trim(), p_notes: f.notes.trim() || null,
    })
    setBusy(false)
    if (error) return setServerError(error.message?.length < 160 ? error.message : `We could not send your request. Please call ${site.phone}.`)
    setDone({ no, service: chosen?.name || 'Other / not sure', date: f.date, time: to12h(f.time), name: f.name.trim() })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (done) {
    const msg = `Hello ${site.name}, I have sent a booking request.\nBooking no: ${done.no}\nName: ${done.name}\nService: ${done.service}\nDate: ${longDate(done.date)}, ${done.time}`
    return (
      <>
        <Seo title="Booking request sent" noindex />
        <Container className="py-12 sm:py-20">
          <div className="mx-auto max-w-xl rounded-card border border-surface-line bg-white p-6 text-center shadow-card sm:p-10">
            <CheckCircle2 className="mx-auto h-14 w-14 text-mint-500" aria-hidden />
            <h1 className="mt-4 text-3xl sm:text-3xl lg:text-3xl">Request sent</h1>
            <p className="mt-2 text-ink-soft">Your booking number is</p>
            <p className="mt-1 break-all font-display text-3xl font-semibold text-brand-700">{done.no}</p>
            <p className="mt-5 text-sm text-ink-soft">This is a request, not a confirmed appointment yet. Our team will check availability and contact you by phone or WhatsApp.</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button href={whatsappLink(msg)} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" aria-hidden />Message us on WhatsApp</Button>
              <Button href={site.tel} variant="secondary"><Phone className="h-4 w-4" aria-hidden />Call us</Button>
            </div>
            <Link to="/" className="mt-6 inline-block text-sm font-semibold text-brand-700 hover:underline">Back to home</Link>
          </div>
        </Container>
      </>
    )
  }

  return (
    <>
      <Seo title="Book a Home Healthcare Service in Patna" description={`Send a booking request to ${site.name}, Rajeev Nagar, Patna. We confirm by phone or WhatsApp after checking availability.`} />
      <PageHeader title="Book an Appointment" text="Send your request. We check availability and confirm by phone or WhatsApp. This is not an emergency service." />
      <Container className="py-8 sm:py-12">
        {!supabaseReady ? (
          <SetupNotice>Online booking is not available right now. Please call us on {site.phone} or message us on WhatsApp.</SetupNotice>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
            <form onSubmit={submit} noValidate className="space-y-4 rounded-card border border-surface-line bg-white p-5 sm:p-7">
              <Field label="Service" id="b-service">
                <select id="b-service" className="field" value={f.service} onChange={set('service')}>
                  <option value="">Other / not sure</option>
                  {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </Field>
              {chosen && (
                <div className="flex items-center justify-between gap-3 rounded-control bg-surface-tint p-3">
                  <div><p className="text-sm font-semibold text-ink">{chosen.name}</p><p className="text-xs text-ink-soft">{chosen.category}</p></div>
                  <PriceTag price={chosen.price} mrp={chosen.mrp} />
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Your name *" id="b-name" error={err.name}><input id="b-name" autoComplete="name" className="field" value={f.name} onChange={set('name')} /></Field>
                <Field label="Phone number *" id="b-phone" error={err.phone}><input id="b-phone" type="tel" inputMode="tel" autoComplete="tel" className="field" value={f.phone} onChange={set('phone')} /></Field>
              </div>
              <Field label="Email (optional)" id="b-email" error={err.email}><input id="b-email" type="email" autoComplete="email" className="field" value={f.email} onChange={set('email')} /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Preferred date *" id="b-date" error={err.date}><input id="b-date" type="date" min={todayLocal()} className="field" value={f.date} onChange={set('date')} /></Field>
                <Field label="Preferred time *" id="b-time" error={err.time}><input id="b-time" type="time" className="field" value={f.time} onChange={set('time')} /></Field>
              </div>
              <Field label="Complete home address *" id="b-address" error={err.address}><textarea id="b-address" rows={3} autoComplete="street-address" className="field" value={f.address} onChange={set('address')} /></Field>
              <Field label="Additional instructions (optional)" id="b-notes" error={err.notes}><textarea id="b-notes" rows={3} className="field" value={f.notes} onChange={set('notes')} /></Field>
              <div aria-hidden style={{ position: 'absolute', left: '-9999px' }}><label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} /></label></div>
              {serverError && <p role="alert" className="rounded-control bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}
              <Button type="submit" size="lg" loading={busy} className="w-full">Send request</Button>
            </form>

            <aside className="h-fit rounded-card bg-surface-tint p-5 sm:p-6">
              <ClipboardCheck className="h-7 w-7 text-brand-600" aria-hidden />
              <h2 className="mt-3 text-xl sm:text-xl">What happens next</h2>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-ink-soft">
                <li>You get a booking number straight away.</li>
                <li>Our team checks availability.</li>
                <li>We confirm by phone or WhatsApp on {site.phone}.</li>
              </ol>
              <p className="mt-4 text-xs text-ink-faint">For a medical emergency, call your local emergency number or go to the nearest hospital.</p>
            </aside>
          </div>
        )}
      </Container>
    </>
  )
}
