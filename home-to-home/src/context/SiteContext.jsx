import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { DEFAULT_SETTINGS } from '../config/defaults.js'

const Ctx = createContext(null)
export const useSite = () => useContext(Ctx)

const digits = (s) => String(s || '').replace(/\D/g, '')
const intl = (p) => { const d = digits(p); return d.length === 10 ? `+91${d}` : `+${d}` }
const pretty = (p) => { const d = digits(intl(p)); return d.length === 12 && d.startsWith('91') ? `+91 ${d.slice(2, 7)} ${d.slice(7)}` : intl(p) }
const waNum = (p) => { const d = digits(p); return d.length === 10 ? `91${d}` : d }
const SAFE_MAP = /^https:\/\/www\.google\.com\/maps(\/embed)?[/?]/

function build(s) {
  const name = s.clinic_name
  const query = `${name}, ${s.address}`
  const hours = String(s.hours || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const [d, ...t] = l.split('|')
    return { d: d.trim(), t: t.join('|').trim() }
  })
  return {
    name, tagline: s.tagline, announcement: s.announcement, email: s.email, address: s.address,
    areas: s.areas_served, about: s.about_text, heroTitle: s.hero_title, heroSubtitle: s.hero_subtitle, hours,
    phone: pretty(s.phone), tel: `tel:${intl(s.phone)}`,
    phone2: s.phone2 ? pretty(s.phone2) : '', tel2: s.phone2 ? `tel:${intl(s.phone2)}` : '',
    whatsapp: waNum(s.whatsapp || s.phone),
    mapEmbed: SAFE_MAP.test(s.map_embed_url || '') ? s.map_embed_url : `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`,
    mapLink: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
    directionsLink: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`,
  }
}

export function SiteProvider({ children }) {
  const [raw, setRaw] = useState(DEFAULT_SETTINGS)

  const refresh = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle()
    if (!data) return
    const merged = { ...DEFAULT_SETTINGS }
    for (const k of Object.keys(DEFAULT_SETTINGS)) if (data[k] !== null && data[k] !== undefined) merged[k] = data[k]
    setRaw(merged)
  }, [])
  useEffect(() => { refresh() }, [refresh])

  const site = useMemo(() => build(raw), [raw])

  // keep the business structured data (used by Google) in sync with the settings
  useEffect(() => {
    const el = document.getElementById('ld-business')
    if (!el) return
    const phones = [site.tel, site.tel2].filter(Boolean).map((t) => t.replace('tel:', ''))
    el.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': ['Pharmacy', 'MedicalClinic'],
      name: site.name,
      url: window.location.origin,
      telephone: phones,
      email: site.email,
      address: { '@type': 'PostalAddress', streetAddress: site.address, addressLocality: 'Patna', addressRegion: 'Bihar', addressCountry: 'IN' },
      areaServed: site.areas,
    })
  }, [site])

  const whatsappLink = useCallback(
    (msg = `Hello ${site.name}, I would like to know more about your services.`) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`,
    [site]
  )

  return <Ctx.Provider value={{ site, whatsappLink, refresh }}>{children}</Ctx.Provider>
}
