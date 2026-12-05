import { useParams } from 'react-router-dom'
import Container from '../components/ui/Container.jsx'
import Button from '../components/ui/Button.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import Seo from '../components/ui/Seo.jsx'
import { useSite } from '../context/SiteContext.jsx'
import { useAsync } from '../lib/useAsync.js'
import { getPost } from '../lib/api.js'
import { paragraphs } from '../lib/format.js'

export default function BlogPost() {
  const { slug } = useParams()
  const { site } = useSite()
  const { data: post, loading } = useAsync(() => getPost(slug), [slug])

  if (loading) return <Container className="py-16"><div className="h-64 animate-pulse rounded-card bg-surface-tint" /></Container>
  if (!post) return (
    <Container className="py-16">
      <Seo title="Article not found" noindex />
      <h1 className="text-4xl sm:text-4xl lg:text-4xl">Article not found</h1>
      <Button to="/blog" variant="secondary" className="mt-6">Back to health tips</Button>
    </Container>
  )
  const ld = {
    '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.excerpt,
    datePublished: post.published_at, dateModified: post.updated_at || post.published_at,
    author: { '@type': 'Organization', name: site.name }, publisher: { '@type': 'Organization', name: site.name },
  }
  return (
    <>
      <Seo title={post.title} description={post.excerpt} jsonLd={ld} />
      <PageHeader title={post.title} text={post.category || undefined} />
      <Container className="max-w-3xl py-10 sm:py-14">
        {paragraphs(post.body).map((p, i) => <p key={i} className="mb-5 text-lg text-ink-soft">{p}</p>)}
        <p className="mt-8 text-sm text-ink-faint">This article is general information and not medical advice. If you feel unwell, please consult a doctor.</p>
        <Button to="/blog" variant="secondary" className="mt-6">More health tips</Button>
      </Container>
    </>
  )
}
