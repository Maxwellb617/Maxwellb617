import { Link } from 'react-router-dom'

export function CreditsPage() {
  return (
    <div className="space-y-3">
      <Link to="/parts" className="inline-flex min-h-11 items-center text-sm text-copper-2">
        ← Parts
      </Link>
      <h2 className="page-title">Credits</h2>
      <p>
        The part drawings in Trace are original SVG illustrations made for this app in the Night Bench style. They are not copied from Wokwi, Fritzing, Tinkercad, or any other parts library.
      </p>
      <p className="text-sm text-muted">
        No third-party graphics are bundled, so no outside illustration license applies. Wokwi links open Wokwi’s own site and are not embedded artwork.
      </p>
    </div>
  )
}
