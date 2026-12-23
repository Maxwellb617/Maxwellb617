// Night Bench drawing of the pin 13 LED path. It shows the electrical order,
// not one breadboard's printed hole numbers.
export function BlinkDiagram({ highlight, alt }: { highlight?: string; alt: string }) {
  const stroke = (name: string) => (highlight === name ? '#ffc14a' : '#8ec5ff')
  return (
    <svg viewBox="0 0 340 188" role="img" aria-label={alt} className="build-diagram">
      <rect x="10" y="18" width="112" height="118" rx="12" fill="#12352f" stroke="#8ec5ff" strokeWidth="3" />
      <text x="66" y="42" textAnchor="middle" fill="#f6f1e6" fontSize="14">Uno</text>
      <circle cx="38" cy="66" r="9" fill={highlight === 'onboard' ? '#7dffd8' : '#243044'} stroke="#f6f1e6" />
      <text x="54" y="70" fill="#f6f1e6" fontSize="12">L</text>
      <rect x="24" y="86" width="52" height="22" rx="6" fill="#0c1428" stroke={stroke('pin13')} strokeWidth="2" />
      <text x="50" y="101" textAnchor="middle" fill="#f6f1e6" fontSize="11">pin 13</text>
      <rect x="80" y="86" width="32" height="22" rx="6" fill="#0c1428" stroke={stroke('gnd')} strokeWidth="2" />
      <text x="96" y="101" textAnchor="middle" fill="#f6f1e6" fontSize="11">GND</text>

      <path d="M122 97 H150" stroke={stroke('pin13')} strokeWidth="4" />
      <rect
        x="150"
        y="83"
        width="50"
        height="28"
        rx="6"
        fill="#c4a574"
        stroke={highlight === 'place' || highlight === 'pin13' || highlight === 'anode' ? '#ffc14a' : '#f6f1e6'}
        strokeWidth="2"
      />
      <text x="175" y="102" textAnchor="middle" fill="#1a120c" fontSize="12">R</text>
      <path d="M200 97 H258" stroke={stroke('anode')} strokeWidth="4" />

      <text x="268" y="36" textAnchor="middle" fill="#f6f1e6" fontSize="12">LED</text>
      <path
        d="M250 58c0-14 8-24 18-24s18 10 18 24v8h-36z"
        fill="#3ecf9a"
        stroke={highlight === 'anode' || highlight === 'gnd' ? '#ffc14a' : '#f6f1e6'}
        strokeWidth="2"
      />
      <path d="M258 66 V97" stroke={stroke('anode')} strokeWidth="3" />
      <path d="M278 66 V118" stroke={stroke('gnd')} strokeWidth="3" />
      <text x="214" y="86" fill="#f6f1e6" fontSize="10">long</text>
      <text x="286" y="112" fill="#f6f1e6" fontSize="10">short</text>

      <path d="M278 118 H300 V156 H96 V108" fill="none" stroke={stroke('gnd')} strokeWidth="4" />
    </svg>
  )
}
