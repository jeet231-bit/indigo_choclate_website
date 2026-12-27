import { useId } from 'react'

type Art = 'bar' | 'bonbons' | 'praline' | 'hamper' | 'sugarfree' | 'corporate'

type Props = {
  art: Art
  accent?: string
  variant?: 'wrapped' | 'open'
  className?: string
  label?: string
  /** Carry the background past the square artwork, for frames that are not square. The frame must clip. */
  bleed?: boolean
}

/** Hand-drawn, macro-lit chocolate illustrations. No photography, no stock. */
export default function ProductArt({ art, accent = '#C9A45C', variant = 'wrapped', className, label, bleed = false }: Props) {
  const uid = useId().replace(/:/g, '')
  const g = `g${uid}`
  const choc = `c${uid}`
  const chocDark = `cd${uid}`
  const shine = `s${uid}`
  const shade = `sh${uid}`

  return (
    <div className={`art-wrap ${className ?? ''}`} aria-hidden={label ? undefined : true} role={label ? 'img' : undefined} aria-label={label}>
      <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id={g} gradientUnits="userSpaceOnUse" cx="160" cy="104" r="312">
            <stop offset="0%" stopColor="#8a5632" />
            <stop offset="48%" stopColor="#4d2f1e" />
            <stop offset="100%" stopColor="#241509" />
          </radialGradient>
          <linearGradient id={choc} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6e4126" />
            <stop offset="38%" stopColor="#472a19" />
            <stop offset="100%" stopColor="#25150c" />
          </linearGradient>
          <linearGradient id={chocDark} x1="0" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#3b2416" />
            <stop offset="100%" stopColor="#160d07" />
          </linearGradient>
          <linearGradient id={shine} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff6e6" stopOpacity="0.5" />
            <stop offset="42%" stopColor="#fff6e6" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#fff6e6" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.42" />
          </linearGradient>
          <filter id={`soft${uid}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <filter id={`grain${uid}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.09" />
            </feComponentTransfer>
            <feComposite in2="SourceGraphic" operator="over" />
          </filter>
        </defs>

        <rect x={bleed ? -200 : 0} y={bleed ? -200 : 0} width={bleed ? 800 : 400} height={bleed ? 800 : 400} fill={`url(#${g})`} />
        <g filter={`url(#soft${uid})`} opacity="0.7">
          <ellipse cx="205" cy="330" rx="125" ry="26" fill="#0c0603" />
        </g>

        {art === 'bar' && <Bar variant={variant} accent={accent} choc={`url(#${choc})`} shine={`url(#${shine})`} shade={`url(#${shade})`} uid={uid} />}
        {art === 'sugarfree' && <Bar variant={variant} accent={accent} choc={`url(#${chocDark})`} shine={`url(#${shine})`} shade={`url(#${shade})`} uid={uid} slim />}
        {art === 'praline' && <Praline accent={accent} choc={`url(#${choc})`} shine={`url(#${shine})`} shade={`url(#${shade})`} uid={uid} />}
        {art === 'bonbons' && <Bonbons accent={accent} choc={`url(#${choc})`} shine={`url(#${shine})`} uid={uid} />}
        {art === 'hamper' && <Hamper accent={accent} choc={`url(#${choc})`} shine={`url(#${shine})`} uid={uid} />}
        {art === 'corporate' && <Corporate accent={accent} choc={`url(#${choc})`} shine={`url(#${shine})`} uid={uid} />}

        <rect y={bleed ? -100 : 0} width="400" height={bleed ? 600 : 400} filter={`url(#grain${uid})`} opacity="0.5" fill="transparent" />
      </svg>
    </div>
  )
}

function Bar({
  variant,
  accent,
  choc,
  shine,
  shade,
  uid,
  slim,
}: {
  variant: 'wrapped' | 'open'
  accent: string
  choc: string
  shine: string
  shade: string
  uid: string
  slim?: boolean
}) {
  // bar with perspective-ish transform and 3x4 segments
  const cols = 3
  const rows = slim ? 4 : 4
  const w = 232
  const h = slim ? 252 : 246
  const gap = 7
  const segW = (w - gap * (cols + 1)) / cols
  const segH = (h - gap * (rows + 1)) / rows

  return (
    <g transform="translate(200 205) rotate(-13) translate(-200 -205)">
      {/* wrapper under, only for open variant */}
      {variant === 'open' && (
        <g transform="translate(-46 26) rotate(-6 200 200)">
          <rect x="88" y="96" width="224" height="238" rx="14" fill={accent} opacity="0.92" />
          <rect x="88" y="96" width="224" height="238" rx="14" fill="url(#none)" />
          <rect x="88" y="96" width="224" height="238" rx="14" fill="#000" opacity="0.18" />
          <text
            x="200"
            y="215"
            textAnchor="middle"
            fontFamily="Fraunces Variable, Georgia, serif"
            fontSize="30"
            fill="#1e120c"
            opacity="0.85"
            letterSpacing="1"
          >
            KAARU
          </text>
          <rect x="150" y="232" width="100" height="1" fill="#1e120c" opacity="0.5" />
          <text x="200" y="258" textAnchor="middle" fontFamily="Manrope Variable, sans-serif" fontSize="9" fill="#1e120c" opacity="0.7" letterSpacing="3">
            70% IDUKKI
          </text>
        </g>
      )}

      {/* bar body */}
      <g transform={variant === 'open' ? 'translate(14 -26)' : ''}>
        <rect x={200 - w / 2} y={200 - h / 2} width={w} height={h} rx="12" fill={choc} />
        <rect x={200 - w / 2} y={200 - h / 2} width={w} height={h} rx="12" fill={shade} opacity="0.25" />
        {Array.from({ length: rows }).map((_, r) =>
          Array.from({ length: cols }).map((_, c) => {
            const x = 200 - w / 2 + gap + c * (segW + gap)
            const y = 200 - h / 2 + gap + r * (segH + gap)
            return (
              <g key={`${r}-${c}`}>
                <rect x={x} y={y} width={segW} height={segH} rx="7" fill={choc} />
                <rect x={x} y={y} width={segW} height={segH} rx="7" fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="1.4" />
                <path
                  d={`M${x + 4} ${y + 4} h${segW - 8} v6 q-${segW / 2 - 4} 5 -${segW - 8} 0 z`}
                  fill="#fff2dd"
                  opacity="0.09"
                />
                <rect x={x} y={y} width={segW} height={segH} rx="7" fill={shine} opacity="0.5" />
              </g>
            )
          }),
        )}
        {/* top-left edge light */}
        <path
          d={`M${200 - w / 2 + 12} ${200 - h / 2} H${200 + w / 2 - 12} Q${200 + w / 2} ${200 - h / 2} ${200 + w / 2} ${200 - h / 2 + 12}`}
          fill="none"
          stroke="#ffeed4"
          strokeOpacity="0.35"
          strokeWidth="2"
        />
      </g>
    </g>
  )
}

function Praline({ accent, choc, shine, shade, uid }: { accent: string; choc: string; shine: string; shade: string; uid: string }) {
  return (
    <g transform="translate(200 205) rotate(-9) translate(-200 -205)">
      <rect x="84" y="78" width="232" height="244" rx="16" fill="#1c1008" />
      <rect x="92" y="86" width="216" height="228" rx="11" fill={choc} />
      <rect x="92" y="86" width="216" height="228" rx="11" fill={shade} opacity="0.2" />
      {[0, 1].map((r) =>
        [0, 1].map((c) => (
          <g key={`${r}${c}`}>
            <rect x={104 + c * 100} y={98 + r * 108} width="88" height="96" rx="9" fill={choc} stroke="#000" strokeOpacity="0.3" />
            <rect x={104 + c * 100} y={98 + r * 108} width="88" height="96" rx="9" fill={shine} opacity="0.4" />
          </g>
        )),
      )}
      {/* pistachio pieces on top-right square */}
      {[
        [188, 120, -20],
        [204, 138, 15],
        [232, 116, 40],
        [246, 146, -8],
        [212, 168, 30],
        [250, 174, 12],
        [180, 158, -35],
      ].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <ellipse rx="10" ry="7" fill="#8da35b" />
          <ellipse rx="10" ry="7" fill="#c9d79b" opacity="0.4" />
          <ellipse cx="-2" cy="-2" rx="4" ry="2.4" fill="#e9efd2" opacity="0.5" />
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${128 + i * 40} ${292 + (i % 2) * 10})`}>
          <ellipse rx="9" ry="6" fill="#8da35b" opacity="0.85" />
          <ellipse cx="-2" cy="-2" rx="3.4" ry="2" fill="#e9efd2" opacity="0.5" />
        </g>
      ))}
      <g opacity="0.28" fill={accent}>
        <circle cx="314" cy="112" r="2" />
        <circle cx="326" cy="134" r="1.4" />
        <circle cx="318" cy="296" r="1.6" />
      </g>
    </g>
  )
}

function Bonbons({ accent, choc, shine, uid }: { accent: string; choc: string; shine: string; uid: string }) {
  const pieces = [
    { x: 116, y: 168, r: 40, swirl: accent, rot: 12 },
    { x: 204, y: 152, r: 42, swirl: '#C9A45C', rot: -20 },
    { x: 292, y: 166, r: 38, swirl: '#E07A2F', rot: 30 },
    { x: 108, y: 254, r: 37, swirl: '#8DA35B', rot: -8 },
    { x: 197, y: 250, r: 42, swirl: accent, rot: 22 },
    { x: 288, y: 252, r: 39, swirl: '#C9A45C', rot: -30 },
  ]
  return (
    <g>
      <g transform="translate(0 12)">
        {pieces.map((p, i) => (
          <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}>
            <ellipse cx="6" cy="10" rx={p.r} ry={p.r * 0.42} fill="#000" opacity="0.55" />
            <circle cx="0" cy="0" r={p.r} fill={choc} />
            <circle cx="0" cy="0" r={p.r} fill={shine} opacity="0.75" />
            <circle cx={-p.r * 0.18} cy={-p.r * 0.28} r={p.r * 0.62} fill="#fff5e4" opacity="0.12" />
            {/* painted swirl */}
            <path
              d={`M${-p.r * 0.7} 0 q${p.r * 0.35} ${-p.r * 0.55} ${p.r * 0.7} ${-p.r * 0.1} q${p.r * 0.3} ${p.r * 0.4} ${-p.r * 0.2} ${p.r * 0.45}`}
              fill="none"
              stroke={p.swirl}
              strokeWidth="6"
              strokeLinecap="round"
              opacity="0.85"
            />
            <path
              d={`M${-p.r * 0.4} ${p.r * 0.35} q${p.r * 0.4} ${p.r * 0.25} ${p.r * 0.75} ${-p.r * 0.05}`}
              fill="none"
              stroke={p.swirl}
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.6"
            />
            <circle cx={p.r * 0.45} cy={p.r * 0.3} r="2" fill="#fff6e6" opacity="0.6" />
          </g>
        ))}
      </g>
      <path d="M92 108 q108 -26 220 4" fill="none" stroke="#C9A45C" strokeOpacity="0.25" strokeWidth="1" />
    </g>
  )
}

function Hamper({ accent, choc, shine, uid }: { accent: string; choc: string; shine: string; uid: string }) {
  return (
    <g>
      {/* box base */}
      <g>
        <path d="M84 210 L200 250 L316 208 L316 320 L200 358 L84 322 Z" fill="#332016" />
        <path d="M84 210 L200 250 L200 358 L84 322 Z" fill="#2a1a11" />
        <path d="M200 250 L316 208 L316 320 L200 358 Z" fill="#3c2519" />
        {/* chocolates peeking above rim */}
        {[
          [120, 214, 17, accent],
          [152, 232, 16, '#8DA35B'],
          [186, 240, 18, '#C9A45C'],
          [222, 236, 16, '#E07A2F'],
          [256, 226, 17, accent],
          [286, 214, 15, '#C9A45C'],
        ].map(([x, y, r, col], i) => (
          <g key={i}>
            <circle cx={x as number} cy={(y as number) - 6} r={r as number} fill={choc} />
            <circle cx={x as number} cy={(y as number) - 6} r={r as number} fill={shine} opacity="0.5" />
            <path
              d={`M${(x as number) - 9} ${(y as number) - 6} q9 -10 18 0`}
              stroke={col as string}
              strokeWidth="3"
              fill="none"
              opacity="0.8"
              strokeLinecap="round"
            />
          </g>
        ))}
        {/* rim */}
        <path d="M84 210 L200 250 L316 208" fill="none" stroke="#6b4a31" strokeWidth="5" strokeLinecap="round" />
        {/* ribbon vertical */}
        <path d="M200 250 L200 358" stroke={accent} strokeWidth="13" opacity="0.92" />
        <path d="M200 250 L200 358" stroke="#fff" strokeWidth="2" opacity="0.2" />
        <path d="M200 250 L84 210" stroke={accent} strokeWidth="9" opacity="0.75" />
      </g>
      {/* lid leaning behind */}
      <g transform="translate(214 76) rotate(8)">
        <rect x="0" y="0" width="150" height="96" rx="7" fill="#2c1a10" />
        <rect x="0" y="0" width="150" height="96" rx="7" fill="none" stroke="#77543a" strokeWidth="1.5" />
        <text x="75" y="44" textAnchor="middle" fontFamily="Fraunces Variable, serif" fontSize="20" fill="#C9A45C" letterSpacing="2">
          KAARU
        </text>
        <rect x="42" y="56" width="66" height="1" fill="#C9A45C" opacity="0.6" />
        <text x="75" y="74" textAnchor="middle" fontFamily="Manrope Variable, sans-serif" fontSize="7" letterSpacing="3" fill="#E8D6C2" opacity="0.7">
          FESTIVE
        </text>
      </g>
      {/* silk ribbon curl */}
      <path d="M286 216 q30 -26 12 -44 q-16 -14 -26 6" fill="none" stroke={accent} strokeWidth="5" strokeLinecap="round" opacity="0.9" />
      <path d="M296 222 q34 -12 32 10 q-2 20 -22 12" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
    </g>
  )
}

function Corporate({ accent, choc, shine, uid }: { accent: string; choc: string; shine: string; uid: string }) {
  return (
    <g>
      <g transform="translate(66 96) rotate(-4)">
        <rect x="0" y="0" width="268" height="212" rx="10" fill="#1b100a" />
        <rect x="0" y="0" width="268" height="212" rx="10" fill="none" stroke="#6b4a31" strokeWidth="1.5" />
        {/* sleeve */}
        <rect x="0" y="72" width="268" height="78" fill={accent} />
        <rect x="0" y="72" width="268" height="78" fill="#000" opacity="0.08" />
        <text x="134" y="112" textAnchor="middle" fontFamily="Fraunces Variable, serif" fontSize="25" fill="#1e120c" letterSpacing="3">
          YOUR LOGO
        </text>
        <text x="134" y="132" textAnchor="middle" fontFamily="Manrope Variable, sans-serif" fontSize="7.5" letterSpacing="4" fill="#1e120c" opacity="0.65">
          FOIL STAMPED SLEEVE
        </text>
        {/* ribbon */}
        <rect x="120" y="0" width="26" height="212" fill="#C9A45C" opacity="0.9" />
        <rect x="120" y="0" width="6" height="212" fill="#fff" opacity="0.18" />
        <path d="M133 0 q26 -20 44 4 q-20 16 -44 -4" fill="#C9A45C" />
      </g>
      {/* card */}
      <g transform="translate(244 264) rotate(7)">
        <rect x="0" y="0" width="86" height="58" rx="4" fill="#F6EDE1" />
        <text x="10" y="20" fontFamily="Fraunces Variable, serif" fontSize="10" fill="#1e120c">
          With care,
        </text>
        <rect x="10" y="28" width="60" height="1" fill="#1e120c" opacity="0.2" />
        <text x="10" y="42" fontFamily="Manrope Variable, sans-serif" fontSize="5.5" letterSpacing="1" fill="#1e120c" opacity="0.55">
          KAARU CHOCOLATE WORKS
        </text>
      </g>
    </g>
  )
}
