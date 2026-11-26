/**
 * Warm, softly lit stand-in scenes for the bean-to-bar stills.
 *
 * Each scene is a real composition (not an outline): warm base, a soft key light
 * from the upper left, objects with modelled shading, and a gentle shadow pool.
 * Served as an inline SVG data URI until the photograph at
 * `content/assets.ts → WALKTHROUGH_STILLS[i].src` exists.
 */

type Scene = {
  accent: string
  warm: string
  deep: string
}

const SCENES: Scene[] = [
  { accent: '#D9A24E', warm: '#6b4527', deep: '#1b100a' },
  { accent: '#9AA867', warm: '#5b4327', deep: '#19100a' },
  { accent: '#E08A45', warm: '#6f3a1d', deep: '#1a0d07' },
  { accent: '#C4674A', warm: '#5c2c22', deep: '#180b08' },
  { accent: '#EBCB92', warm: '#63513e', deep: '#1a120c' },
]

const shell = (i: number, inner: string, w: number, h: number) => {
  const s = SCENES[i % SCENES.length]
  const id = `s${i}`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1200" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="bg${id}" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="${s.warm}"/>
      <stop offset="55%" stop-color="${s.deep}"/>
      <stop offset="100%" stop-color="#120a06"/>
    </linearGradient>
    <radialGradient id="key${id}" cx="0.28" cy="0.16" r="0.85">
      <stop offset="0%" stop-color="#ffe9c6" stop-opacity="0.42"/>
      <stop offset="45%" stop-color="#f3c98d" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#f3c98d" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="pool${id}" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="#000" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="lit${id}" x1="0" y1="0" x2="0.7" y2="1">
      <stop offset="0%" stop-color="#f0d2a4" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0"/>
    </linearGradient>
    <filter id="soft${id}" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="16"/>
    </filter>
  </defs>
  <rect width="1000" height="1200" fill="url(#bg${id})"/>
  <rect width="1000" height="1200" fill="url(#key${id})"/>
  ${inner}
  <rect width="1000" height="1200" fill="url(#lit${id})" opacity="0.22" style="mix-blend-mode:screen"/>
  <rect width="1000" height="1200" fill="#120a06" opacity="0.14"/>
</svg>`
}

/* soft elliptical shadow under an object */
const shadow = (i: number, cx: number, cy: number, rx: number, ry: number) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#pool${i})"/>`

/* ---------- 01 · cocoa pods in the shade ---------- */
function beanScene() {
  const pods = [
    { x: 250, y: 690, r: -16, len: 150, wid: 96, tone: '#8a5227', hi: '#c98a4a' },
    { x: 520, y: 760, r: 8, len: 168, wid: 104, tone: '#7a4520', hi: '#b87a3c' },
    { x: 760, y: 640, r: -32, len: 140, wid: 88, tone: '#93592a', hi: '#d79a58' },
    { x: 400, y: 930, r: 22, len: 176, wid: 108, tone: '#6e3d1c', hi: '#a86c33' },
    { x: 690, y: 950, r: -6, len: 158, wid: 98, tone: '#81481f', hi: '#bf8141' },
  ]
  const pod = (p: (typeof pods)[number]) => `
    <g transform="translate(${p.x} ${p.y}) rotate(${p.r})">
      <ellipse rx="${p.len / 2}" ry="${p.wid / 2}" fill="${p.tone}"/>
      <ellipse cx="-${p.len * 0.12}" cy="-${p.wid * 0.14}" rx="${p.len * 0.3}" ry="${p.wid * 0.24}" fill="${p.hi}" opacity="0.45"/>
      <path d="M-${p.len * 0.42} 0 Q 0 -${p.wid * 0.34} ${p.len * 0.42} 0" fill="none" stroke="#2c170c" stroke-opacity="0.35" stroke-width="3"/>
      <path d="M-${p.len * 0.42} 0 Q 0 ${p.wid * 0.34} ${p.len * 0.42} 0" fill="none" stroke="#2c170c" stroke-opacity="0.25" stroke-width="3"/>
    </g>`
  return `
    <rect x="0" y="820" width="1000" height="380" fill="#2a180d"/>
    <rect x="0" y="820" width="1000" height="6" fill="#40261a" opacity="0.7"/>
    ${shadow(0, 500, 900, 400, 90)}
    ${pods.map(pod).join('')}
    <g opacity="0.5" filter="url(#soft0)">
      <ellipse cx="880" cy="180" rx="150" ry="90" fill="#7f9a4e" opacity="0.35"/>
      <ellipse cx="120" cy="240" rx="120" ry="80" fill="#5f7a3c" opacity="0.28"/>
    </g>`
}

/* ---------- 02 · wooden fermentation boxes ---------- */
function fermentScene() {
  const slats = Array.from({ length: 5 }, (_, k) => `<rect x="300" y="${640 + k * 56}" width="480" height="46" rx="4" fill="${k % 2 ? '#5f3f22' : '#6b4a28'}"/>`).join('')
  return `
    <rect x="0" y="880" width="1000" height="320" fill="#22140b"/>
    ${shadow(1, 540, 906, 300, 46)}
    <g>
      <rect x="290" y="560" width="500" height="52" rx="6" fill="#7a5530"/>
      <rect x="290" y="560" width="500" height="16" rx="6" fill="#9a7044" opacity="0.7"/>
      ${slats}
      <rect x="290" y="560" width="26" height="330" fill="#4b2f18" opacity="0.55"/>
      <rect x="764" y="560" width="26" height="330" fill="#3b2412" opacity="0.55"/>
    </g>
    <g opacity="0.9">
      <ellipse cx="540" cy="556" rx="240" ry="34" fill="#4d3218"/>
      <ellipse cx="540" cy="550" rx="228" ry="26" fill="#8f5b2c" opacity="0.55"/>
      ${Array.from({ length: 24 }, (_, k) => {
        const a = (k / 24) * Math.PI * 2
        return `<ellipse cx="${540 + Math.cos(a) * (60 + (k % 5) * 30)}" cy="${548 + Math.sin(a) * (10 + (k % 3) * 9)}" rx="17" ry="10" fill="#a5703a" transform="rotate(${k * 13} ${540 + Math.cos(a) * 60} 548)"/>`
      }).join('')}
    </g>
    <g opacity="0.45" filter="url(#soft1)">
      <ellipse cx="180" cy="220" rx="170" ry="120" fill="#c9a45c" opacity="0.22"/>
    </g>`
}

/* ---------- 03 · drum roaster ---------- */
function roastScene() {
  return `
    <rect x="0" y="880" width="1000" height="320" fill="#1b0f09"/>
    ${shadow(2, 540, 906, 280, 44)}
    <g>
      <rect x="250" y="690" width="500" height="196" rx="14" fill="#3a2416"/>
      <rect x="250" y="690" width="500" height="24" rx="12" fill="#55351f"/>
      <rect x="300" y="740" width="76" height="146" rx="8" fill="#2a1a0f" opacity="0.8"/>
      <rect x="410" y="740" width="180" height="60" rx="10" fill="#1f120a" opacity="0.6"/>
      <circle cx="690" cy="790" r="34" fill="#c9a45c" opacity="0.8"/>
      <circle cx="690" cy="790" r="18" fill="#8a6a2c"/>
    </g>
    <g>
      <circle cx="520" cy="500" r="220" fill="#33200f"/>
      <circle cx="520" cy="500" r="196" fill="#241509"/>
      <circle cx="520" cy="500" r="150" fill="url(#pool2)" opacity="0"/>
      <circle cx="520" cy="500" r="146" fill="#1a0e07"/>
      <circle cx="520" cy="500" r="126" fill="#7d3d16" opacity="0.55"/>
      <circle cx="520" cy="500" r="104" fill="#c26a22" opacity="0.5"/>
      <circle cx="520" cy="500" r="74" fill="#e79a44" opacity="0.5"/>
      <circle cx="486" cy="466" r="54" fill="#ffcb85" opacity="0.35" filter="url(#soft2)"/>
      <line x1="520" y1="500" x2="520" y2="262" stroke="#0e0804" stroke-width="10" opacity="0.6"/>
      <line x1="520" y1="500" x2="710" y2="620" stroke="#0e0804" stroke-width="10" opacity="0.5"/>
      <circle cx="520" cy="500" r="230" fill="none" stroke="#c9a45c" stroke-opacity="0.22" stroke-width="3"/>
    </g>
    <g opacity="0.5" filter="url(#soft2)">
      <ellipse cx="860" cy="240" rx="170" ry="120" fill="#e08a45" opacity="0.22"/>
    </g>`
}

/* ---------- 04 · stone melanger ---------- */
function concheScene() {
  return `
    <rect x="0" y="860" width="1000" height="340" fill="#190d08"/>
    ${shadow(3, 520, 890, 320, 52)}
    <g>
      <path d="M300 700 Q 300 560 520 560 Q 740 560 740 700 L 730 830 Q 520 880 310 830 Z" fill="#4a2c1d"/>
      <path d="M300 700 Q 300 560 520 560 Q 740 560 740 700 L 730 830 Q 520 880 310 830 Z" fill="url(#lit3)" opacity="0.5"/>
      <ellipse cx="520" cy="664" rx="196" ry="66" fill="#2a1710"/>
      <ellipse cx="520" cy="656" rx="180" ry="54" fill="#5c2f1c"/>
      <ellipse cx="520" cy="650" rx="146" ry="40" fill="#3a1d11"/>
      <ellipse cx="520" cy="644" rx="120" ry="28" fill="#8a5330" opacity="0.55"/>
      <ellipse cx="486" cy="636" rx="56" ry="12" fill="#d8a273" opacity="0.4"/>
      <rect x="494" y="360" width="54" height="270" rx="16" fill="#5a4030"/>
      <rect x="494" y="360" width="18" height="270" rx="9" fill="#8a6a52" opacity="0.6"/>
      <circle cx="521" cy="356" r="46" fill="#6b4a35"/>
      <circle cx="521" cy="356" r="46" fill="none" stroke="#c9a45c" stroke-opacity="0.35" stroke-width="3"/>
    </g>
    <g opacity="0.45" filter="url(#soft3)">
      <ellipse cx="180" cy="230" rx="170" ry="130" fill="#c4674a" opacity="0.24"/>
    </g>`
}

/* ---------- 05 · marble tempering slab ---------- */
function temperScene() {
  return `
    <rect x="0" y="0" width="1000" height="1200" fill="#2f261e"/>
    <polygon points="90,700 1000,560 1000,1200 0,1200 0,760" fill="#8d8377"/>
    <polygon points="90,700 1000,560 1000,600 60,742" fill="#c3b8a8" opacity="0.55"/>
    <polygon points="90,700 1000,560 1000,1200 0,1200 0,760" fill="url(#lit4)" opacity="0.4"/>
    ${shadow(4, 560, 860, 300, 60)}
    <g transform="translate(540 790) rotate(-9)">
      <rect x="-210" y="-120" width="420" height="250" rx="16" fill="#2a160d"/>
      <rect x="-210" y="-120" width="420" height="250" rx="16" fill="url(#lit4)" opacity="0.35"/>
      <rect x="-196" y="-106" width="392" height="222" rx="10" fill="#3d1f11" opacity="0.7"/>
      <g>
        <rect x="-186" y="-96" width="180" height="100" rx="7" fill="#5a2c15"/>
        <rect x="-186" y="-96" width="180" height="100" rx="7" fill="url(#lit4)" opacity="0.5"/>
        <rect x="6" y="-96" width="180" height="100" rx="7" fill="#50270f"/>
        <rect x="6" y="-96" width="180" height="100" rx="7" fill="url(#lit4)" opacity="0.4"/>
        <rect x="-186" y="16" width="180" height="100" rx="7" fill="#4a2410"/>
        <rect x="6" y="16" width="180" height="100" rx="7" fill="#5a2c15"/>
        <rect x="6" y="16" width="180" height="100" rx="7" fill="url(#lit4)" opacity="0.45"/>
      </g>
    </g>
    <g opacity="0.7">
      <path d="M180 700 L 300 640 L 330 656 L 210 716 Z" fill="#c9a45c" opacity="0.7"/>
      <path d="M-40 760 L 120 690 L 150 706 L -10 776 Z" fill="#c9a45c" opacity="0.5"/>
    </g>
    <g opacity="0.45" filter="url(#soft4)">
      <ellipse cx="820" cy="220" rx="200" ry="150" fill="#f0d9a8" opacity="0.28"/>
    </g>`
}

const BUILDERS = [beanScene, fermentScene, roastScene, concheScene, temperScene]

export function stillDataUri(index: number, w = 1000, h = 1200) {
  const i = Math.max(0, Math.min(BUILDERS.length - 1, index))
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(shell(i, BUILDERS[i](), w, h))}`
}
