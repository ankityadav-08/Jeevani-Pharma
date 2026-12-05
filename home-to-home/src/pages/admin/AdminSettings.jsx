import { useEffect, useState } from 'react'
import Button from '../../components/ui/Button.jsx'
import { supabase } from '../../lib/supabase.js'
import { useSite } from '../../context/SiteContext.jsx'
import { DEFAULT_SETTINGS } from '../../config/defaults.js'

const GROUPS = [
  { title: 'Business', fields: [
    { k: 'clinic_name', label: 'Business name *' },
    { k: 'tagline', label: 'Tagline' },
    { k: 'announcement', label: 'Announcement bar', hint: 'Shown at the top of every page. Leave empty to hide. Example: Open this Sunday 9 AM to 2 PM.' },
  ] },
  { title: 'Contact and location', fields: [
    { k: 'phone', label: 'Main phone *', hint: 'Example: +91 93041 55706' },
    { k: 'phone2', label: 'Second phone (optional)' },
    { k: 'whatsapp', label: 'WhatsApp number', hint: 'With country code and no spaces. Example: 919304155706' },
    { k: 'email', label: 'Email' },
    { k: 'address', label: 'Address *', type: 'textarea', rows: 2 },
    { k: 'areas_served', label: 'Areas you serve', hint: 'Shown on the website and used by Google.' },
    { k: 'map_embed_url', label: 'Google Maps embed (optional)', type: 'textarea', rows: 3, hint: 'On Google Maps: Share, then Embed a map, copy the HTML and paste it here. Leave empty to find the clinic by address.' },
    { k: 'hours', label: 'Opening hours', type: 'textarea', rows: 4, hint: 'One line per day, like: Monday - Saturday | 8:00 AM - 8:00 PM' },
  ] },
  { title: 'Home page', fields: [
    { k: 'hero_title', label: 'Main heading *', type: 'textarea', rows: 2 },
    { k: 'hero_subtitle', label: 'Short introduction', type: 'textarea', rows: 3 },
  ] },
  { title: 'About page', fields: [
    { k: 'about_text', label: 'About text', type: 'textarea', rows: 8, hint: 'Leave a blank line between paragraphs.' },
  ] },
]
const KEYS = GROUPS.flatMap((g) => g.fields.map((f) => f.k))
const cleanMap = (v) => { const t = v.trim(); const m = t.match(/src="([^"]+)"/); return m ? m[1] : t }

function Password() {
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [msg, setMsg] = useState({ ok: false, text: '' })
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (a.length < 8) return setMsg({ ok: false, text: 'Use at least 8 characters.' })
    if (a !== b) return setMsg({ ok: false, text: 'The two passwords do not match.' })
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password: a })
    setBusy(false)
    if (error) return setMsg({ ok: false, text: error.message })
    setA(''); setB(''); setMsg({ ok: true, text: 'Password changed.' })
  }
  return (
    <form onSubmit={submit} className="rounded-card border border-surface-line bg-white p-5 sm:p-7">
      <h2 className="text-xl sm:text-xl">Change password</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div><label className="field-label" htmlFor="pw1">New password</label><input id="pw1" type="password" autoComplete="new-password" className="field" value={a} onChange={(e) => setA(e.target.value)} /></div>
        <div><label className="field-label" htmlFor="pw2">Repeat new password</label><input id="pw2" type="password" autoComplete="new-password" className="field" value={b} onChange={(e) => setB(e.target.value)} /></div>
      </div>
      {msg.text && <p role="status" className={`mt-3 text-sm ${msg.ok ? 'text-mint-700' : 'text-alert-700'}`}>{msg.text}</p>}
      <Button type="submit" loading={busy} className="mt-4">Change password</Button>
    </form>
  )
}

export default function AdminSettings() {
  const { refresh } = useSite()
  const [v, setV] = useState(null)
  const [err, setErr] = useState({})
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState({ ok: false, text: '' })

  useEffect(() => {
    supabase.from('site_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => {
      const s = {}
      KEYS.forEach((k) => { s[k] = String((data && data[k] != null ? data[k] : DEFAULT_SETTINGS[k]) ?? '') })
      setV(s)
    })
  }, [])

  const set = (k) => (e) => setV({ ...v, [k]: e.target.value })

  const save = async (e) => {
    e.preventDefault()
    const er = {}
    if (!v.clinic_name.trim()) er.clinic_name = 'Business name is required.'
    if (v.phone.replace(/\D/g, '').length < 10) er.phone = 'Enter a valid phone number.'
    if (!v.address.trim()) er.address = 'Address is required.'
    if (!v.hero_title.trim()) er.hero_title = 'Main heading is required.'
    if (v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim())) er.email = 'Enter a valid email.'
    const map = cleanMap(v.map_embed_url)
    if (map && !/^https:\/\/www\.google\.com\/maps(\/embed)?[/?]/.test(map)) er.map_embed_url = 'Paste the embed code from Google Maps (Share, then Embed a map).'
    setErr(er)
    if (Object.keys(er).length) return setMsg({ ok: false, text: 'Please fix the highlighted fields.' })

    setSaving(true)
    const row = { id: 1 }
    KEYS.forEach((k) => { row[k] = v[k].trim() })
    row.map_embed_url = map
    const { error } = await supabase.from('site_settings').upsert(row)
    setSaving(false)
    if (error) return setMsg({ ok: false, text: error.message })
    await refresh()
    setV({ ...v, map_embed_url: map })
    setMsg({ ok: true, text: 'Saved. Your website is updated.' })
  }

  if (!v) return <div className="h-64 animate-pulse rounded-card bg-white" />

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl sm:text-4xl lg:text-4xl">Settings</h1><p className="mt-1 text-sm text-ink-soft">Change your phone numbers, address, hours and page text. The website updates as soon as you save.</p></div>
      <form onSubmit={save} noValidate className="space-y-6">
        {GROUPS.map((g) => (
          <section key={g.title} className="rounded-card border border-surface-line bg-white p-5 sm:p-7">
            <h2 className="text-xl sm:text-xl">{g.title}</h2>
            <div className="mt-4 grid gap-4">
              {g.fields.map((f) => (
                <div key={f.k}>
                  <label className="field-label" htmlFor={`s-${f.k}`}>{f.label}</label>
                  {f.type === 'textarea'
                    ? <textarea id={`s-${f.k}`} rows={f.rows || 3} className="field" value={v[f.k]} onChange={set(f.k)} />
                    : <input id={`s-${f.k}`} className="field" value={v[f.k]} onChange={set(f.k)} />}
                  {f.hint && <p className="mt-1 text-xs text-ink-faint">{f.hint}</p>}
                  {err[f.k] && <p className="field-error">{err[f.k]}</p>}
                </div>
              ))}
            </div>
          </section>
        ))}
        <div className="sticky bottom-3 flex flex-wrap items-center gap-3 rounded-full bg-white p-3 shadow-lift">
          <Button type="submit" loading={saving}>Save changes</Button>
          {msg.text && <p role="status" className={`text-sm font-semibold ${msg.ok ? 'text-mint-700' : 'text-alert-700'}`}>{msg.text}</p>}
        </div>
      </form>
      <Password />
    </div>
  )
}
