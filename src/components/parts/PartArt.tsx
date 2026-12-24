import type { LedState, PartId } from '../../data/parts.ts'

const ink = '#f6f1e6'
const copper = '#ff7a32'
const line = '#8ec5ff'
const board = '#12352f'
const panel = '#17233c'

function LedShape({ state }: { state?: LedState }) {
  const fill = state === 'on' ? '#7dffd8' : state === 'dim' ? '#3d8f7c' : state === 'off' ? '#243044' : '#3ecf9a'
  const glow = state === 'on' ? 0.9 : state === 'dim' ? 0.35 : 0
  return (
    <g>
      <ellipse cx="32" cy="22" rx="12" ry="14" fill={fill} opacity={0.35 + glow * 0.5} />
      <path d="M22 28c0-10 4-18 10-18s10 8 10 18v6H22z" fill={fill} stroke={ink} strokeWidth="1.5" />
      <path d="M28 34v16M36 34v22" stroke={ink} strokeWidth="2" strokeLinecap="round" />
    </g>
  )
}

function UnoShape({ ledState, highlightPin }: { ledState?: LedState; highlightPin?: string }) {
  const pinOn = highlightPin === '13'
  return (
    <g>
      <rect x="4" y="8" width="88" height="52" rx="6" fill={board} stroke={line} strokeWidth="2" />
      <rect x="8" y="14" width="10" height="16" rx="1" fill="#0c1428" stroke={copper} />
      <rect x="70" y="16" width="16" height="10" rx="1" fill={panel} stroke={ink} strokeWidth="1" />
      <circle cx="58" cy="24" r="7" fill={ledState === 'on' ? '#7dffd8' : ledState === 'dim' ? '#3d8f7c' : '#243044'} stroke={ink} strokeWidth="1.2" />
      <text x="58" y="40" textAnchor="middle" fill={ink} fontSize="7">L</text>
      {['13', 'GND', '5V', '3V3'].map((label, index) => (
        <g key={label}>
          <rect x={18 + index * 16} y="50" width="8" height="6" fill={label === '13' && pinOn ? copper : '#0c1428'} stroke={ink} strokeWidth="0.8" />
          <text x={22 + index * 16} y="48" textAnchor="middle" fill={label === '13' && pinOn ? copper : ink} fontSize="5">{label}</text>
        </g>
      ))}
    </g>
  )
}

export function PartArt({
  part,
  ledState,
  highlightPin,
  title,
}: {
  part: PartId
  ledState?: LedState
  highlightPin?: string
  title?: string
}) {
  const label = title ?? part
  return (
    <svg viewBox="0 0 96 68" role="img" aria-label={label} className="part-art">
      {part === 'uno' ? <UnoShape ledState={ledState} highlightPin={highlightPin} /> : null}
      {part === 'led' ? <LedShape state={ledState} /> : null}
      {part === 'resistor' ? (
        <g>
          <path d="M8 34h18M70 34h18" stroke={ink} strokeWidth="2" />
          <rect x="26" y="24" width="44" height="20" rx="4" fill="#c4a574" stroke={ink} />
          <rect x="32" y="24" width="4" height="20" fill="#c4492c" />
          <rect x="40" y="24" width="4" height="20" fill="#c4492c" />
          <rect x="48" y="24" width="4" height="20" fill="#6d2f2f" />
          <rect x="58" y="24" width="4" height="20" fill="#d4af37" />
        </g>
      ) : null}
      {part === 'photoresistor' ? (
        <g>
          <circle cx="48" cy="28" r="16" fill="#e7c27a" stroke={ink} strokeWidth="1.5" />
          <path d="M36 28c4-8 8 8 12 0s8 8 12 0" fill="none" stroke="#6d2f2f" strokeWidth="2" />
          <path d="M42 44v14M54 44v14" stroke={ink} strokeWidth="2" />
        </g>
      ) : null}
      {part === 'button' ? (
        <g>
          <rect x="28" y="16" width="40" height="28" rx="4" fill={panel} stroke={ink} />
          <circle cx="48" cy="30" r="8" fill={copper} />
          <path d="M34 44v12M42 44v12M54 44v12M62 44v12" stroke={ink} strokeWidth="2" />
        </g>
      ) : null}
      {part === 'potentiometer' ? (
        <g>
          <circle cx="48" cy="30" r="16" fill={panel} stroke={ink} strokeWidth="1.5" />
          <path d="M48 30l8-8" stroke={copper} strokeWidth="3" strokeLinecap="round" />
          <path d="M36 46v12M48 46v12M60 46v12" stroke={ink} strokeWidth="2" />
        </g>
      ) : null}
      {part === 'buzzer' ? (
        <g>
          <circle cx="48" cy="30" r="16" fill="#1a1a1a" stroke={ink} strokeWidth="1.5" />
          <circle cx="48" cy="30" r="4" fill={copper} />
          <text x="48" y="22" textAnchor="middle" fill={ink} fontSize="8">+</text>
          <path d="M42 46v12M54 46v12" stroke={ink} strokeWidth="2" />
        </g>
      ) : null}
      {part === 'servo' ? (
        <g>
          <rect x="22" y="22" width="40" height="24" rx="3" fill={panel} stroke={ink} />
          <rect x="62" y="28" width="14" height="8" fill={copper} />
          <circle cx="78" cy="32" r="6" fill="none" stroke={ink} strokeWidth="2" />
          <path d="M30 46v10M40 46v10M50 46v10" stroke={ink} strokeWidth="2" />
        </g>
      ) : null}
      {part === 'motor' ? (
        <g>
          <rect x="24" y="20" width="40" height="28" rx="12" fill="#8aa0b8" stroke={ink} />
          <rect x="64" y="30" width="16" height="8" fill={ink} />
          <path d="M32 48v10M48 48v10" stroke={copper} strokeWidth="2" />
        </g>
      ) : null}
      {part === 'breadboard' ? (
        <g>
          <rect x="10" y="10" width="76" height="48" rx="4" fill="#e7e1d2" stroke={ink} />
          <path d="M16 18h64M16 50h64" stroke="#c4492c" strokeWidth="2" />
          {[0, 1, 2, 3, 4].map((row) =>
            [0, 1, 2, 3, 4, 5, 6].map((col) => (
              <circle key={`${row}-${col}`} cx={22 + col * 9} cy={26 + row * 5} r="1.3" fill="#5c6b7a" />
            )),
          )}
        </g>
      ) : null}
      {part === 'battery' ? (
        <g>
          <rect x="18" y="20" width="56" height="28" rx="4" fill={panel} stroke={ink} />
          <rect x="74" y="28" width="6" height="12" fill={copper} />
          <text x="32" y="38" fill={ink} fontSize="10">+</text>
          <text x="58" y="38" fill={ink} fontSize="10">−</text>
        </g>
      ) : null}
      {part === 'jumper' ? (
        <g>
          <path d="M16 46c12-28 52-28 64 0" fill="none" stroke={copper} strokeWidth="3" />
          <rect x="10" y="42" width="10" height="8" rx="1" fill={ink} />
          <rect x="76" y="42" width="10" height="8" rx="1" fill={ink} />
        </g>
      ) : null}
    </svg>
  )
}

export function PartPicture({
  part,
  asset,
  ledState,
  highlightPin,
  title,
}: {
  part: PartId
  asset?: string
  ledState?: LedState
  highlightPin?: string
  title?: string
}) {
  if (asset) return <img src={asset} alt={title ?? part} className="part-photo" />
  return <PartArt part={part} ledState={ledState} highlightPin={highlightPin} title={title} />
}
