import { money, discountPct } from '../../lib/format.js'

export default function PriceTag({ price, mrp }) {
  if (price == null) return <p className="text-sm font-semibold text-ink-soft">Call for price</p>
  const off = discountPct(mrp, price)
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <span className="text-xl font-bold text-ink">{money(price)}</span>
      {off > 0 && (<><span className="text-sm text-ink-faint line-through">{money(mrp)}</span><span className="badge bg-mint-100 text-mint-700">{off}% off</span></>)}
    </div>
  )
}
