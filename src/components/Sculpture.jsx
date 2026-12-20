const tones = {
  violet: ['#c9a7ff', '#7c3aed', '#43189a'],
  ivory: ['#ffffff', '#d9d6ec', '#8d88b3'],
  amber: ['#ffe0a3', '#f0a030', '#95530a'],
  sky: ['#b9ecff', '#38aee0', '#0f567c'],
  base: ['#4a4670', '#2b2848', '#17152b'],
}

// Shared gradients. Rendered once in App; every drawing refers to them by id.
export function SculptureDefs() {
  return (
    <svg className="svg-defs" width="0" height="0" aria-hidden="true">
      <defs>
        {Object.entries(tones).map(([name, [light, mid, dark]]) => (
          <linearGradient key={name} id={`tone-${name}`} gradientUnits="userSpaceOnUse" x1="62" y1="50" x2="180" y2="190">
            <stop offset="0" stopColor={light} />
            <stop offset="0.5" stopColor={mid} />
            <stop offset="1" stopColor={dark} />
          </linearGradient>
        ))}
        {/* The fine horizontal lines a 3D printer leaves */}
        <pattern id="layers" width="6" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 2.5H6" stroke="#000" strokeOpacity="0.14" strokeWidth="0.8" />
        </pattern>
      </defs>
    </svg>
  )
}

function Solid({ as: Tag = 'path', tone, ...shape }) {
  return (
    <>
      <Tag {...shape} fill={`url(#tone-${tone})`} />
      <Tag {...shape} fill="url(#layers)" />
    </>
  )
}

function ScissorHalf({ flip }) {
  const s = flip ? -1 : 1
  return (
    <>
      <g transform={`rotate(${32 * s} 120 122)`} fill="none" stroke="url(#tone-sky)">
        <path d="M120 122V142" strokeWidth="11" />
        <circle cx="120" cy="158" r="17" strokeWidth="9" />
      </g>
      <g transform={`rotate(${13 * s} 120 122)`}>
        <Solid tone="ivory" d="M111 128L117 34Q120 28 123 34L129 128Z" />
      </g>
    </>
  )
}

const shapes = {
  cup: (
    <>
      <path d="M163 108C204 100 202 160 157 154" fill="none" stroke="url(#tone-violet)" strokeWidth="11" />
      <Solid tone="violet" d="M72 94L80 162Q84 188 106 190H134Q156 188 160 162L168 94Z" />
      <ellipse cx="120" cy="94" rx="48" ry="12" fill="#d9c2ff" />
      <ellipse cx="120" cy="95" rx="41" ry="8.5" fill="#2a1206" />
      <g fill="none" stroke="url(#tone-ivory)" strokeWidth="7" strokeLinecap="round">
        <path d="M108 92C96 76 120 68 108 48" />
        <path d="M132 92C120 74 146 62 132 36" />
      </g>
    </>
  ),
  scissors: (
    <>
      <ScissorHalf />
      <ScissorHalf flip />
      <circle cx="120" cy="122" r="5.5" fill="#43189a" />
    </>
  ),
  hat: (
    <>
      <Solid tone="ivory" d="M84 190V136C50 132 50 88 84 84C88 48 152 48 156 84C190 88 190 132 156 136V190Z" />
      <path d="M84 162H156" stroke="#7c3aed" strokeWidth="10" />
      <path d="M104 150V120M120 150V112M136 150V120" stroke="#8d88b3" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  bell: (
    <>
      <Solid as="rect" tone="amber" x="114" y="92" width="12" height="20" />
      <Solid as="circle" tone="amber" cx="120" cy="88" r="11" />
      <Solid tone="amber" d="M62 168A58 62 0 0 1 178 168Z" />
      <Solid as="rect" tone="violet" x="52" y="168" width="136" height="16" rx="8" />
      <path d="M80 152C84 132 96 122 108 118" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  tooth: (
    <>
      <Solid tone="ivory" d="M120 66C100 46 62 54 62 96C62 126 80 134 84 166C87 192 104 192 108 170C111 150 115 142 120 142C125 142 129 150 132 170C136 192 153 192 156 166C160 134 178 126 178 96C178 54 140 46 120 66Z" />
      <path d="M78 98C78 82 86 74 96 74" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  logo: (
    <>
      <Solid tone="base" d="M128 42L188 76V146L128 180L68 146V76Z" />
      <Solid tone="violet" d="M116 46L176 80V150L116 184L56 150V80Z" />
      <text x="116" y="124" textAnchor="middle" fontSize="27" fontWeight="800" letterSpacing="1" fill="#fff">LOGO</text>
    </>
  ),
}

export default function Sculpture({ shape, title }) {
  return (
    <svg className="sculpture" viewBox="0 0 240 240" role="img" aria-label={title}>
      <ellipse cx="120" cy="222" rx="92" ry="11" fill="#000" opacity="0.35" />
      <Solid tone="base" d="M44 188V206A76 16 0 0 0 196 206V188Z" />
      <ellipse cx="120" cy="188" rx="76" ry="16" fill="#4a4670" />
      {shapes[shape]}
      <g fill="none" stroke="#c9a7ff" strokeWidth="2.4" strokeLinecap="round" transform="translate(112 207)">
        <path d="M0 4Q3 7 0 11M6 1.5Q11 7 6 13M12 -1Q19 7 12 15" />
      </g>
    </svg>
  )
}
