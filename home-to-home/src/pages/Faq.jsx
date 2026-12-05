import Container from '../components/ui/Container.jsx'
import Accordion from '../components/ui/Accordion.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import Seo from '../components/ui/Seo.jsx'
import { useSite } from '../context/SiteContext.jsx'
import { useAsync } from '../lib/useAsync.js'
import { getFaqs } from '../lib/api.js'

export default function Faq() {
  const { site } = useSite()
  const { data, loading } = useAsync(getFaqs, [])
  const items = (data || []).map((f) => ({ q: f.question, a: f.answer }))
  const ld = items.length ? {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })),
  } : null
  return (
    <>
      <Seo title="FAQ" description={`Answers about medicines, booking and home healthcare at ${site.name}, Rajeev Nagar, Patna.`} jsonLd={ld} />
      <PageHeader title="Frequently Asked Questions" text="Quick answers about medicines, booking and visits." />
      <Container className="max-w-3xl py-10 sm:py-14">
        {loading ? <div className="h-40 animate-pulse rounded-card bg-surface-tint" />
          : items.length ? <Accordion items={items} />
          : <p className="rounded-card border border-dashed border-brand-300 p-8 text-center text-ink-soft">Questions will appear here soon. Please call {site.phone} if you need help.</p>}
      </Container>
    </>
  )
}
