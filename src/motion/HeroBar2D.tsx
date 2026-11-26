import { useEffect, useRef } from 'react'
import gsap from 'gsap'

/**
 * Lite hero bar: the same unwrap sequence in layered 2D, no physics.
 *
 * Layers (back to front): foil back, chocolate body, four squares, the snap
 * square, foil lid (hinged at its top edge), foil corner, then the ribbon and
 * bow. GSAP plays the intro once; pointer parallax is capped at 8px.
 */
export function HeroBar2D({ className = '' }: { className?: string }) {
  const root = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const q = gsap.utils.selector(el)
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
    tl.fromTo(q('[data-bow]'), { scale: 1, rotate: 0 }, { scale: 1.22, rotate: 8, duration: 0.85 }, 0)
      .to(q('[data-ribbon]'), { y: -150, x: 34, rotate: -10, opacity: 0, duration: 1.1 }, 0.5)
      .to(q('[data-lid]'), { rotateX: -74, y: -14, duration: 1 }, 1.1)
      .to(q('[data-corner]'), { rotateY: 52, opacity: 0.9, duration: 0.9 }, 1.2)
      .to(q('[data-snap]'), { rotateX: -32, y: -9, duration: 0.6 }, 1.85)
      .to(q('[data-shadow]'), { scaleX: 1.06, opacity: 0.4, duration: 1 }, 1.9)

    // idle float
    gsap.to(q('[data-float]'), {
      y: -5,
      rotate: -1.6,
      duration: 3,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      delay: 2.5,
    })

    const wrap = q('[data-parallax]')[0] as HTMLElement | undefined
    let raf = 0
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    const loop = () => {
      cx += (tx - cx) * 0.14
      cy += (ty - cy) * 0.14
      if (wrap) wrap.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`
      if (Math.abs(cx - tx) > 0.1 || Math.abs(cy - ty) > 0.1) raf = requestAnimationFrame(loop)
      else raf = 0
    }
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const dx = (e.clientX - (r.left + r.width / 2)) / Math.max(1, r.width)
      const dy = (e.clientY - (r.top + r.height / 2)) / Math.max(1, r.height)
      tx = Math.max(-8, Math.min(8, dx * 16))
      ty = Math.max(-8, Math.min(8, dy * 16))
      if (!raf) raf = requestAnimationFrame(loop)
    }
    const onLeave = () => {
      tx = 0
      ty = 0
      if (!raf) raf = requestAnimationFrame(loop)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)

    return () => {
      tl.kill()
      gsap.killTweensOf(q('[data-float]'))
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={root} className={className} aria-hidden>
      <div data-parallax className="h-full w-full" style={{ perspective: '900px' }}>
        <div data-float className="h-full w-full">
          <svg viewBox="0 0 300 320" className="block h-full w-full" role="presentation">
            <defs>
              <linearGradient id="h2Foil" x1="0" y1="0" x2="0.85" y2="1">
                <stop offset="0%" stopColor="#f4dcaa" />
                <stop offset="34%" stopColor="#c9a45c" />
                <stop offset="62%" stopColor="#e8ca94" />
                <stop offset="100%" stopColor="#9c7a36" />
              </linearGradient>
              <linearGradient id="h2Foil2" x1="0" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#ffeec4" />
                <stop offset="100%" stopColor="#b7902f" />
              </linearGradient>
              <linearGradient id="h2Choc" x1="0" y1="0" x2="0.4" y2="1">
                <stop offset="0%" stopColor="#4d2a17" />
                <stop offset="100%" stopColor="#2a150c" />
              </linearGradient>
              <linearGradient id="h2Square" x1="0" y1="0" x2="0.3" y2="1">
                <stop offset="0%" stopColor="#59301a" />
                <stop offset="100%" stopColor="#361b0e" />
              </linearGradient>
              <linearGradient id="h2Silk" x1="0" y1="0" x2="0.4" y2="1">
                <stop offset="0%" stopColor="#f6e3bc" />
                <stop offset="55%" stopColor="#d5b478" />
                <stop offset="100%" stopColor="#a9863f" />
              </linearGradient>
              <radialGradient id="h2Sheen" cx="0.3" cy="0.12" r="0.7">
                <stop offset="0%" stopColor="#fffaf0" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#fffaf0" stopOpacity="0" />
              </radialGradient>
              <filter id="h2Blur" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="9" />
              </filter>
            </defs>

            <ellipse data-shadow cx="150" cy="286" rx="96" ry="12" fill="#0b0604" opacity="0.5" filter="url(#h2Blur)" />

            {/* foil back */}
            <rect x="52" y="96" width="196" height="130" rx="7" fill="url(#h2Foil2)" opacity="0.9" />
            <rect x="52" y="96" width="196" height="130" rx="7" fill="url(#h2Sheen)" opacity="0.5" />

            {/* chocolate body */}
            <rect x="60" y="104" width="180" height="118" rx="6" fill="url(#h2Choc)" />
            {[0, 1].map((r) =>
              [0, 1].map((c) => (
                <rect
                  key={`${r}${c}`}
                  x={71 + c * 88}
                  y={116 + r * 52}
                  width="82"
                  height="44"
                  rx="4"
                  fill="url(#h2Square)"
                />
              )),
            )}

            {/* the turned-up square */}
            <g data-snap style={{ transformOrigin: '112px 138px' }}>
              <rect x="71" y="116" width="82" height="44" rx="4" fill="#6a3a1e" />
              <rect x="71" y="116" width="82" height="14" rx="4" fill="#fff3dc" opacity="0.14" />
              <rect x="71" y="116" width="82" height="44" rx="4" fill="url(#h2Sheen)" />
            </g>

            {/* foil lid, hinged along its top edge */}
            <g data-lid style={{ transformOrigin: '150px 96px', transformBox: 'view-box' } as React.CSSProperties}>
              <rect x="52" y="96" width="196" height="66" rx="6" fill="url(#h2Foil)" />
              <rect x="52" y="96" width="196" height="66" rx="6" fill="url(#h2Sheen)" opacity="0.7" />
              <rect x="96" y="112" width="108" height="26" rx="3" fill="#f4e8d5" opacity="0.92" />
              <text
                x="150"
                y="130"
                textAnchor="middle"
                fontFamily="Fraunces Variable, Georgia, serif"
                fontSize="11"
                letterSpacing="2.6"
                fill="#2a1a12"
              >
                KAARU
              </text>
            </g>

            {/* peeling corner */}
            <g data-corner style={{ transformOrigin: '248px 96px', transformBox: 'view-box' } as React.CSSProperties}>
              <path d="M232 96h16v20z" fill="url(#h2Foil2)" />
            </g>

            {/* ribbon + bow */}
            <g data-ribbon>
              <rect x="139" y="94" width="22" height="134" fill="url(#h2Silk)" opacity="0.95" />
              <rect x="52" y="150" width="196" height="14" fill="url(#h2Silk)" opacity="0.95" />
              <g data-bow style={{ transformOrigin: '150px 96px' }}>
                <path d="M150 96c-14-12-34-10-34 2s20 12 34-2Z" fill="url(#h2Silk)" />
                <path d="M150 96c14-12 34-10 34 2s-20 12-34-2Z" fill="url(#h2Silk)" />
                <circle cx="150" cy="96" r="7" fill="#ffeec4" />
                <path d="M144 100c-6 18-2 30-9 40l7 2c6-12 6-24 8-40Z" fill="url(#h2Silk)" opacity="0.9" />
                <path d="M156 100c6 18 2 30 9 40l-7 2c-6-12-6-24-8-40Z" fill="url(#h2Silk)" opacity="0.9" />
              </g>
            </g>
          </svg>
        </div>
      </div>
    </div>
  )
}
