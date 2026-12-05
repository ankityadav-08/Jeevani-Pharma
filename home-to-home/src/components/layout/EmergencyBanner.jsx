import { TriangleAlert } from 'lucide-react'

export default function EmergencyBanner() {
  return (
    <div role="note" className="bg-alert-50 text-alert-700 border-b border-alert-500/20">
      <div className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-2 text-sm sm:items-center sm:justify-center sm:px-6">
        <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" aria-hidden />
        <p>
          <strong>Not an emergency service.</strong> In a medical emergency, call your local emergency number or go to the nearest hospital.
        </p>
      </div>
    </div>
  )
}
