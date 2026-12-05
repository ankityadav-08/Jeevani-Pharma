import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export default function Accordion({ items }) {
  const [open, setOpen] = useState(0)
  return (
    <div className="divide-y divide-surface-line rounded-card border border-surface-line bg-white">
      {items.map((it, i) => {
        const isOpen = open === i
        return (
          <div key={it.q}>
            <button
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-ink hover:text-brand-700"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? -1 : i)}
            >
              {it.q}
              <ChevronDown className={`h-5 w-5 shrink-0 text-brand-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
            </button>
            {isOpen && <p className="px-5 pb-5 text-ink-soft">{it.a}</p>}
          </div>
        )
      })}
    </div>
  )
}
