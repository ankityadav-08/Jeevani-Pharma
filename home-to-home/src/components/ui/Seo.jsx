import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useSite } from '../../context/SiteContext.jsx'

function meta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.setAttribute('content', content)
}

// Sets the page title, description, canonical link and structured data for each page.
export default function Seo({ title, description, jsonLd, noindex = false }) {
  const { site } = useSite()
  const { pathname } = useLocation()
  const ld = jsonLd ? JSON.stringify(jsonLd) : ''

  useEffect(() => {
    const full = title ? `${title} | ${site.name}` : `${site.name} | Pharmacy & Clinic in Rajeev Nagar, Patna`
    const desc = description ||
      `${site.name}, ${site.address}. Check medicine prices and availability, consult doctors and book nursing, lab and home healthcare services.`
    const url = `${window.location.origin}${pathname === '/' ? '/' : pathname.replace(/\/$/, '')}`

    document.title = full
    meta('name', 'description', desc)
    meta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
    meta('property', 'og:title', full)
    meta('property', 'og:description', desc)
    meta('property', 'og:url', url)
    meta('property', 'og:type', 'website')
    meta('property', 'og:site_name', site.name)

    let link = document.head.querySelector('link[rel="canonical"]')
    if (!link) { link = document.createElement('link'); link.setAttribute('rel', 'canonical'); document.head.appendChild(link) }
    link.setAttribute('href', url)

    let script = document.getElementById('ld-page')
    if (ld) {
      if (!script) { script = document.createElement('script'); script.type = 'application/ld+json'; script.id = 'ld-page'; document.head.appendChild(script) }
      script.textContent = ld
    } else if (script) script.remove()

    return () => document.getElementById('ld-page')?.remove()
  }, [title, description, ld, noindex, site.name, site.address, pathname])

  return null
}
