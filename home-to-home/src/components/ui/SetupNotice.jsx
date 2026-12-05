import { DatabaseZap } from 'lucide-react'

export default function SetupNotice({ children }) {
  return (
    <div className="flex items-start gap-3 rounded-card border border-dashed border-brand-300 bg-white p-5 text-sm text-ink-soft">
      <DatabaseZap className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden />
      <p>{children || 'The database is not connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file and restart the dev server.'}</p>
    </div>
  )
}
