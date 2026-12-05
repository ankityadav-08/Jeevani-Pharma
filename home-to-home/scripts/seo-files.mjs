// Runs after `vite build`. Writes dist/sitemap.xml and dist/robots.txt.
import { writeFileSync, mkdirSync } from 'node:fs'
try { process.loadEnvFile('.env') } catch { /* env comes from Vercel in production */ }

const base = (process.env.VITE_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')).replace(/\/$/, '')

mkdirSync('dist', { recursive: true })

if (!base) {
  writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nDisallow: /admin\n')
  console.warn('[seo] VITE_SITE_URL not set: skipped sitemap.xml. Set it to your live address and rebuild.')
  process.exit(0)
}

const pages = ['/', '/medicines', '/services', '/book', '/about', '/faq', '/blog', '/contact']
let posts = []
const url = process.env.VITE_SUPABASE_URL
const key = process.env.VITE_SUPABASE_ANON_KEY
if (url && key) {
  try {
    const res = await fetch(`${url}/rest/v1/blog_posts?select=slug,updated_at&is_published=eq.true`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
    })
    if (res.ok) posts = await res.json()
  } catch { /* sitemap still works without blog posts */ }
}

const today = new Date().toISOString().slice(0, 10)
const entry = (loc, date) => `  <url><loc>${base}${loc}</loc><lastmod>${date}</lastmod></url>`
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages.map((p) => entry(p, today)), ...posts.map((p) => entry(`/blog/${p.slug}`, (p.updated_at || today).slice(0, 10)))].join('\n')}
</urlset>
`
writeFileSync('dist/sitemap.xml', xml)
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${base}/sitemap.xml\n`)
console.log(`[seo] sitemap.xml written with ${pages.length + posts.length} URLs for ${base}`)
