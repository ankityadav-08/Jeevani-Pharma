import { MapPin, Navigation } from 'lucide-react'
import Button from './Button.jsx'
import { useSite } from '../../context/SiteContext.jsx'

export default function MapEmbed() {
  const { site } = useSite()
  return (
    <div className="overflow-hidden rounded-card border border-surface-line bg-white shadow-card">
      <iframe
        title={`${site.name} on Google Maps`}
        src={site.mapEmbed}
        className="h-72 w-full border-0 sm:h-96"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <p className="flex items-start gap-2 text-sm text-ink-soft">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden />
          {site.name}, {site.address}
        </p>
        <div className="flex gap-2">
          <Button href={site.directionsLink} target="_blank" rel="noreferrer" size="sm" className="flex-1 sm:flex-none">
            <Navigation className="h-4 w-4" aria-hidden /> Get directions
          </Button>
          <Button href={site.mapLink} target="_blank" rel="noreferrer" size="sm" variant="secondary" className="flex-1 sm:flex-none">
            Open in Maps
          </Button>
        </div>
      </div>
    </div>
  )
}
