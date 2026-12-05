import { Phone, MessageCircle, CalendarCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSite } from '../../context/SiteContext.jsx'

// Sticky bottom bar, phones only. Call and WhatsApp are one tap away on every page.
export default function MobileActionBar() {
  const { site, whatsappLink } = useSite()
  const item = 'flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-semibold'
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-surface-line bg-white/95 backdrop-blur md:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="flex gap-2 px-3 py-2">
        <a href={site.tel} className={`${item} bg-brand-50 text-brand-700`}><Phone className="h-4 w-4" aria-hidden />Call</a>
        <a href={whatsappLink()} target="_blank" rel="noreferrer" className={`${item} bg-mint-100 text-mint-700`}><MessageCircle className="h-4 w-4" aria-hidden />WhatsApp</a>
        <Link to="/book" className={`${item} bg-brand-600 text-white`}><CalendarCheck className="h-4 w-4" aria-hidden />Book</Link>
      </div>
    </div>
  )
}
