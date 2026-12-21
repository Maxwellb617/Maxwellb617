import { Link } from 'react-router-dom'
import { PartPicture } from '../components/parts/PartArt.tsx'
import { PARTS } from '../data/parts.ts'

export function PartsLibrary() {
  return (
    <div className="space-y-4">
      <h2 className="page-title">Parts</h2>
      <p className="text-muted">Original Night Bench drawings. A photo can replace a drawing later from the part data.</p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {PARTS.map((part) => (
          <li key={part.id}>
            {part.ready ? (
              <Link to={`/parts/${part.id}`} className="toy-card flex min-h-28 flex-col items-center gap-2 p-3 text-center">
                <PartPicture part={part.id} asset={part.asset} title={part.name} />
                <span className="font-semibold">{part.name}</span>
              </Link>
            ) : (
              <div className="toy-card flex min-h-28 flex-col items-center gap-2 p-3 text-center">
                <PartPicture part={part.id} asset={part.asset} title={part.name} />
                <span className="font-semibold">{part.name}</span>
                <span className="text-xs text-muted">Card not written yet</span>
              </div>
            )}
          </li>
        ))}
      </ul>
      <Link to="/credits" className="inline-flex min-h-11 items-center text-copper-2">
        Credits
      </Link>
    </div>
  )
}
