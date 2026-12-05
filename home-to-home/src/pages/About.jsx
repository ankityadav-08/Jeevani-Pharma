import { MapPin, Phone } from 'lucide-react'
import Container from '../components/ui/Container.jsx'
import Button from '../components/ui/Button.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import Seo from '../components/ui/Seo.jsx'
import { useSite } from '../context/SiteContext.jsx'
import { paragraphs } from '../lib/format.js'

export default function About() {
  const { site } = useSite()
  return (
    <>
      <Seo title="About Us" description={`About ${site.name}, a pharmacy and clinic on ${site.address}. Serving ${site.areas}.`} />
      <PageHeader title={`About ${site.name}`} text="A pharmacy and clinic serving Rajeev Nagar, Patna." />
      <Container className="grid gap-10 py-10 sm:py-14 lg:grid-cols-[1fr_22rem]">
        <div className="max-w-2xl space-y-5 text-lg text-ink-soft">
          {paragraphs(site.about).map((p, i) => <p key={i}>{p}</p>)}
          <div className="flex flex-wrap gap-3 pt-2">
            <Button to="/medicines">Check medicines</Button>
            <Button to="/services" variant="secondary">See services</Button>
          </div>
          <p className="pt-4 text-sm">{site.name} is not an emergency service and does not provide medical diagnosis through this website.</p>
        </div>
        <aside className="h-fit space-y-4 rounded-card bg-surface-tint p-6">
          <h2 className="text-xl sm:text-xl">Visit us</h2>
          <p className="flex items-start gap-2 text-sm text-ink-soft"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />{site.address}</p>
          <p className="text-sm text-ink-soft">Serving {site.areas}.</p>
          <a href={site.tel} className="flex items-center gap-2 text-sm font-semibold text-brand-700"><Phone className="h-4 w-4" aria-hidden />{site.phone}</a>
          <Button href={site.directionsLink} target="_blank" rel="noreferrer" size="sm" variant="secondary">Get directions</Button>
        </aside>
      </Container>
    </>
  )
}
