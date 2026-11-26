import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { business } from '../content/business'
import { site } from '../data/site'
import { useMagnetic } from '../lib/motion'
import { useMotionTier } from '../motion/useMotionTier'
import { useNearViewport } from '../motion/useNearViewport'
import { HeroBar2D } from '../motion/HeroBar2D'

const HeroBar3D = lazy(() => import('../motion/HeroBar3D').then((m) => ({ default: m.HeroBar3D })))

/* ---------- the pour ---------- */
function PourSurface() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div className="pour-base absolute inset-0" />
      <div className="pour-sheen absolute inset-0" />
      <div className="pour-gloss pour-gloss-a" />
      <div className="pour-gloss pour-gloss-b" />
      <div className="pour-gloss pour-gloss-c" />
      <svg
        className="absolute inset-x-0 top-0 h-[90px] w-full"
        viewBox="0 0 1200 90"
        preserveAspectRatio="none"
        aria-hidden
      >
        <defs>
          <linearGradient id="crest" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C9A45C" stopOpacity="0.45" />
            <stop offset="45%" stopColor="#8a5a32" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#2a190f" stopOpacity="0" />
          </linearGradient>
          <filter id="crestBlur">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <path
          className="pour-crest"
          d="M0 26C140 8 250 44 400 30S640 6 790 26s260 12 410-8v90H0Z"
          fill="url(#crest)"
          filter="url(#crestBlur)"
        />
      </svg>
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(21,12,8,.9) 0%, rgba(21,12,8,.35) 22%, transparent 46%)',
        }}
      />
    </div>
  )
}

/* ---------- static frame: the opened bar, foil peeled back ---------- */
function HeroStill({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 420 440" className="block h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="hsFoil" x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#f4dcaa" />
          <stop offset="34%" stopColor="#c9a45c" />
          <stop offset="64%" stopColor="#e8ca94" />
          <stop offset="100%" stopColor="#9c7a36" />
        </linearGradient>
        <linearGradient id="hsFoilBack" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#ffeec4" />
          <stop offset="100%" stopColor="#b7902f" />
        </linearGradient>
        <linearGradient id="hsChoc" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0%" stopColor="#4d2a17" />
          <stop offset="100%" stopColor="#28140b" />
        </linearGradient>
        <linearGradient id="hsSquare" x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0%" stopColor="#5b3119" />
          <stop offset="100%" stopColor="#34190d" />
        </linearGradient>
        <radialGradient id="hsSheen" cx="0.28" cy="0.1" r="0.75">
          <stop offset="0%" stopColor="#fffaf0" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#fffaf0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hsSilk" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#f6e3bc" />
          <stop offset="55%" stopColor="#d5b478" />
          <stop offset="100%" stopColor="#a9863f" />
        </linearGradient>
        <filter id="hsBlur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id="hsSoft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      <ellipse cx="212" cy="382" rx="122" ry="14" fill="#0b0604" opacity="0.5" filter="url(#hsBlur)" />

      {/* foil back sheet, slightly rotated */}
      <g transform="rotate(-3 210 250)">
        <rect x="88" y="146" width="242" height="168" rx="8" fill="url(#hsFoilBack)" opacity="0.85" />
        <rect x="88" y="146" width="242" height="168" rx="8" fill="url(#hsSheen)" opacity="0.5" />
      </g>

      {/* chocolate body */}
      <g transform="rotate(-3 210 250)">
        <rect x="98" y="152" width="222" height="150" rx="7" fill="url(#hsChoc)" />
        {[0, 1].map((r) =>
          [0, 1].map((c) => (
            <rect
              key={`${r}${c}`}
              x={110 + c * 106}
              y={164 + r * 68}
              width="100"
              height="60"
              rx="5"
              fill="url(#hsSquare)"
            />
          )),
        )}
        {/* turned-up square, catching the light */}
        <g transform="rotate(-12 160 194)">
          <rect x="110" y="164" width="100" height="60" rx="5" fill="#7a4523" />
          <rect x="110" y="164" width="100" height="18" rx="5" fill="#fff3dc" opacity="0.2" />
        </g>
        <rect x="98" y="152" width="222" height="150" rx="7" fill="url(#hsSheen)" opacity="0.35" />
      </g>

      {/* foil lid, peeled up and back */}
      {open ? (
        <g transform="rotate(-16 330 152)">
          <path d="M104 152h228l-14-58H118Z" fill="url(#hsFoil)" />
          <path d="M104 152h228l-14-58H118Z" fill="url(#hsSheen)" opacity="0.7" />
          <rect x="152" y="108" width="132" height="30" rx="4" fill="#f4e8d5" opacity="0.94" />
          <text
            x="218"
            y="128"
            textAnchor="middle"
            fontFamily="Fraunces Variable, Georgia, serif"
            fontSize="12"
            letterSpacing="3"
            fill="#2a1a12"
          >
            KAARU
          </text>
        </g>
      ) : null}

      {/* loose silk ribbon, hanging off the corner */}
      <g transform="rotate(8 300 320)">
        <path d="M292 190c16 22 22 66 8 104 10 2 20 2 26-6-8-34-4-72 6-96Z" fill="url(#hsSilk)" opacity="0.9" filter="url(#hsSoft)" />
        <path d="M292 190c16 22 22 66 8 104 10 2 20 2 26-6-8-34-4-72 6-96Z" fill="url(#hsSilk)" />
      </g>
    </svg>
  )
}

export function Hero() {
  const reduce = useReducedMotion()
  const wrap = useRef<HTMLDivElement | null>(null)
  const cta1 = useMagnetic<HTMLAnchorElement>(0.22)
  const cta2 = useMagnetic<HTMLAnchorElement>(0.22)
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end start'] })
  const objectY = useTransform(scrollYProgress, [0, 1], ['0%', '-8%'])
  const objectOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])
  const pourScale = useTransform(scrollYProgress, [0, 1], [1, 1.14])

  const { tier } = useMotionTier()
  const [ready3d, setReady3d] = useState(false)
  const objectNear = useNearViewport<HTMLDivElement>('20%')

  const words: { text: string; italic?: boolean }[] = [
    { text: 'Chocolate,' },
    { text: 'made' },
    { text: 'unhurried.', italic: true },
  ]

  const lines = tier === 'static' || reduce

  return (
    <div ref={wrap} className="relative min-h-[100svh] overflow-hidden bg-cocoa">
      {/* pour surface */}
      <motion.div
        className="absolute inset-x-0 bottom-0 h-[66%]"
        style={{ scale: reduce ? 1 : pourScale, transformOrigin: '50% 100%' }}
      >
        <PourSurface />
      </motion.div>

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(21,12,8,.86) 0%, rgba(21,12,8,.35) 34%, rgba(21,12,8,0) 58%, rgba(21,12,8,.55) 100%)',
        }}
      />

      <motion.div className="pad-x shell relative flex min-h-[100svh] flex-col justify-between pb-8 pt-[calc(var(--header-h)+2.2rem)]">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <p className="max-w-[34ch] text-[0.78rem] leading-relaxed text-milk/70">
            Single-origin cocoa from Idukki, Kerala, finished by hand in small batches.
          </p>
          {business.batchLabel ? (
            <div className="hidden items-center gap-3 lg:flex">
              <span className="h-px w-12 bg-gold/60" />
              <span className="text-[0.66rem] uppercase tracking-[0.24em] text-gold">{business.batchLabel}</span>
            </div>
          ) : null}
        </div>

        <div className="grid flex-1 items-center gap-8 py-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:py-0">
          <div className="relative order-2 lg:order-1">
            <h1 className="display h-hero text-cream" aria-label="Chocolate, made unhurried.">
              {words.map((w, i) => (
                <span key={w.text} className="block overflow-hidden pb-[0.06em]">
                  <span
                    className={lines ? 'block' : 'hero-line block'}
                    style={{
                      ...(w.italic ? { fontStyle: 'italic', fontWeight: 300 } : null),
                      ...(lines
                        ? null
                        : { animationDelay: `${0.55 + i * 0.12}s`, ['--underline-delay' as string]: '1.35s' }),
                    }}
                  >
                    {w.italic ? (
                      <span className="relative inline-block">
                        {w.text}
                        <svg
                          className="absolute -bottom-[0.06em] left-0 w-full"
                          height="12"
                          viewBox="0 0 300 12"
                          preserveAspectRatio="none"
                          aria-hidden
                        >
                          <path
                            className={lines ? undefined : 'hero-underline'}
                            d="M2 8.5C60 3.5 156 2.5 298 6.5"
                            fill="none"
                            stroke="#C9A45C"
                            strokeWidth="2"
                            strokeLinecap="round"
                            style={lines ? undefined : { strokeDasharray: 320, strokeDashoffset: 0 }}
                          />
                        </svg>
                      </span>
                    ) : (
                      w.text
                    )}
                  </span>
                </span>
              ))}
            </h1>

            <div className="mt-8 flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between lg:mt-10">
              <p className="lede max-w-[36ch] text-[0.98rem]">{site.shortPitch}</p>
              <div className="flex flex-wrap items-center gap-3">
                <a ref={cta1} href="#collections" className="btn">
                  Shop the collection
                </a>
                <Link ref={cta2} to="/gifting" className="btn btn-outline">
                  Gift a box
                </Link>
              </div>
            </div>
          </div>

          {/* the one animated object */}
          <motion.div
            ref={objectNear.ref}
            className="relative order-1 mx-auto w-full max-w-[300px] lg:order-2 lg:max-w-[420px]"
            style={{ y: reduce ? 0 : objectY, opacity: reduce ? 1 : objectOpacity }}
          >
            <div className="relative aspect-[420/440] w-full">
              <div
                className="absolute inset-0 transition-opacity duration-500"
                style={{ opacity: ready3d && tier === 'full' ? 0 : 1 }}
              >
                <HeroStill open={tier !== 'static'} />
              </div>

              {tier === 'full' ? (
                <div className="absolute inset-0" style={{ opacity: ready3d ? 1 : 0, transition: 'opacity .6s ease-out' }}>
                  <Suspense fallback={null}>
                    <HeroBar3D active={objectNear.near && !reduce} onReady={() => setReady3d(true)} />
                  </Suspense>
                </div>
              ) : tier === 'lite' ? (
                <div className="absolute inset-0">
                  <HeroBar2D className="h-full w-full" />
                </div>
              ) : null}
            </div>
          </motion.div>
        </div>

        <div className="mt-10 flex items-end justify-between gap-6 border-t border-cream/14 pt-5">
          <div className="grid flex-1 grid-cols-2 gap-4 text-[0.7rem] text-milk/55 sm:grid-cols-4">
            <span>Idukki, Kerala</span>
            <span className="hidden sm:block">Made by hand in Kochi</span>
            <span className="hidden sm:block">Insulated shipping</span>
            {business.fssaiLicence ? (
              <span>
                FSSAI <span className="tnum">{business.fssaiLicence}</span>
              </span>
            ) : (
              <span className="hidden sm:block">Pan-India delivery</span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2 text-[0.66rem] uppercase tracking-[0.2em] text-milk/45">
            <span className="hidden sm:inline">Scroll</span>
            <span className="relative block h-10 w-px overflow-hidden bg-cream/20">
              <span className="scroll-cue absolute inset-x-0 top-0 h-4 bg-gold" />
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
