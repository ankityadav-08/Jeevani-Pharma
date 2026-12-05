import { useState } from 'react'
import { MapPin, Phone, Mail, MessageCircle, Clock } from 'lucide-react'
import Container from '../components/ui/Container.jsx'
import Button from '../components/ui/Button.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import MapEmbed from '../components/ui/MapEmbed.jsx'
import Seo from '../components/ui/Seo.jsx'
import { useSite } from '../context/SiteContext.jsx'

const card = 'rounded-card border border-surface-line bg-white p-5'

export default function Contact() {
  const { site, whatsappLink } = useSite()
  const [f, setF] = useState({ name: '', phone: '', message: '' })
  const [err, setErr] = useState({})
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (f.name.trim().length < 2) er.name = 'Enter your name.'
    if (!/^\+?[0-9][0-9 -]{7,14}$/.test(f.phone.trim())) er.phone = 'Enter a valid phone number.'
    if (f.message.trim().length < 5) er.message = 'Write a short message.'
    setErr(er)
    if (Object.keys(er).length) return
    window.open(whatsappLink(`Hello, I am ${f.name.trim()} (${f.phone.trim()}). ${f.message.trim()}`), '_blank', 'noreferrer')
  }

  const info = [
    { icon: Phone, l: 'Phone', v: site.phone, href: site.tel },
    ...(site.tel2 ? [{ icon: Phone, l: 'Second phone', v: site.phone2, href: site.tel2 }] : []),
    { icon: MessageCircle, l: 'WhatsApp', v: 'Chat with our team', href: whatsappLink(), ext: true },
    { icon: Mail, l: 'Email', v: site.email, href: `mailto:${site.email}` },
    { icon: MapPin, l: 'Address', v: site.address, href: site.mapLink, ext: true },
  ]
  return (
    <>
      <Seo title="Contact and Location, Rajeev Nagar, Patna" description={`Call, WhatsApp or visit ${site.name}, ${site.address}. Phone ${site.phone}.`} />
      <PageHeader title="Contact Us" text="Questions about a medicine, a service or a booking? We are happy to help." />
      <Container className="py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-3">
            {info.map(({ icon: Icon, l, v, href, ext }) => (
              <a key={l} href={href} {...(ext ? { target: '_blank', rel: 'noreferrer' } : {})} className={`${card} flex items-center gap-4 transition hover:shadow-card`}>
                <Icon className="h-6 w-6 shrink-0 text-brand-600" aria-hidden />
                <span className="min-w-0"><span className="block text-sm text-ink-faint">{l}</span><span className="break-words font-semibold text-ink">{v}</span></span>
              </a>
            ))}
            {site.hours.length > 0 && (
              <div className={card}>
                <p className="flex items-center gap-2 font-semibold text-ink"><Clock className="h-5 w-5 text-brand-600" aria-hidden />Opening hours</p>
                <ul className="mt-2 space-y-1 text-sm text-ink-soft">{site.hours.map((h) => <li key={h.d} className="flex justify-between gap-4"><span>{h.d}</span><span>{h.t}</span></li>)}</ul>
              </div>
            )}
          </div>

          <form onSubmit={submit} noValidate className={`${card} space-y-4 sm:p-7`}>
            <h2 className="text-2xl sm:text-2xl">Send us a message</h2>
            <div><label className="field-label" htmlFor="c-name">Your name</label><input id="c-name" autoComplete="name" className="field" value={f.name} onChange={set('name')} />{err.name && <p className="field-error">{err.name}</p>}</div>
            <div><label className="field-label" htmlFor="c-phone">Phone number</label><input id="c-phone" type="tel" inputMode="tel" autoComplete="tel" className="field" value={f.phone} onChange={set('phone')} />{err.phone && <p className="field-error">{err.phone}</p>}</div>
            <div><label className="field-label" htmlFor="c-msg">Message</label><textarea id="c-msg" rows={4} className="field" value={f.message} onChange={set('message')} />{err.message && <p className="field-error">{err.message}</p>}</div>
            <Button type="submit" className="w-full"><MessageCircle className="h-4 w-4" aria-hidden />Send on WhatsApp</Button>
            <p className="text-xs text-ink-faint">This opens WhatsApp with your message ready to send.</p>
          </form>
        </div>
        <div className="mt-10"><MapEmbed /></div>
      </Container>
    </>
  )
}
