import { Link } from 'react-router-dom'
import Container from '../components/ui/Container.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import Seo from '../components/ui/Seo.jsx'
import { useSite } from '../context/SiteContext.jsx'
import { useAsync } from '../lib/useAsync.js'
import { getPosts } from '../lib/api.js'

export default function Blog() {
  const { site } = useSite()
  const { data, loading } = useAsync(getPosts, [])
  const posts = data || []
  return (
    <>
      <Seo title="Health Tips" description={`Health tips and awareness articles from ${site.name}, Rajeev Nagar, Patna.`} />
      <PageHeader title="Health Tips" text="Simple health information from our team. This is general advice, not a diagnosis." />
      <Container className="py-10 sm:py-14">
        {loading ? <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-44 animate-pulse rounded-card bg-surface-tint" />)}</div>
          : posts.length === 0 ? <p className="rounded-card border border-dashed border-brand-300 p-8 text-center text-ink-soft">New articles are coming soon.</p>
          : (
            <div className="grid gap-4 md:grid-cols-3">
              {posts.map((p) => (
                <Link key={p.slug} to={`/blog/${p.slug}`} className="rounded-card border border-surface-line bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-card">
                  {p.category && <span className="badge bg-brand-50 text-brand-700">{p.category}</span>}
                  <h2 className="mt-3 text-lg sm:text-lg">{p.title}</h2>
                  <p className="mt-2 text-sm text-ink-soft">{p.excerpt}</p>
                </Link>
              ))}
            </div>
          )}
      </Container>
    </>
  )
}
