import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import Lenis from 'lenis'

export const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------------- smooth scroll ---------------- */
let lenisInstance: Lenis | null = null
const scrollListeners = new Set<(y: number) => void>()

export function getScrollY() {
  if (lenisInstance) return lenisInstance.scroll
  return typeof window === 'undefined' ? 0 : window.scrollY
}

export function onLenisScroll(cb: (y: number) => void) {
  scrollListeners.add(cb)
  return () => {
    scrollListeners.delete(cb)
  }
}

export function SmoothScroll() {
  useEffect(() => {
    if (prefersReduced()) {
      const onWin = () => {
        const y = window.scrollY
        scrollListeners.forEach((cb) => cb(y))
      }
      window.addEventListener('scroll', onWin, { passive: true })
      return () => window.removeEventListener('scroll', onWin)
    }
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    })
    lenisInstance = lenis
    lenis.on('scroll', ({ scroll }: { scroll: number }) => {
      scrollListeners.forEach((cb) => cb(scroll))
    })
    let raf = 0
    const loop = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      lenisInstance = null
    }
  }, [])
  return null
}

export const scrollToTop = () => {
  if (lenisInstance) lenisInstance.scrollTo(0, { immediate: true })
  else window.scrollTo(0, 0)
}

export const lockScroll = (locked: boolean) => {
  if (lenisInstance) locked ? lenisInstance.stop() : lenisInstance.start()
  document.body.style.overflow = locked ? 'hidden' : ''
}

/* ---------------- analytics ---------------- */
type EventName = 'add_to_cart' | 'begin_checkout' | 'purchase' | 'enquiry_submitted' | 'newsletter_signup' | 'view_item'

export function track(event: EventName, payload: Record<string, unknown> = {}) {
  // Placeholder analytics hook — connect GA4 / Meta Pixel / server events here.
  if (import.meta.env.DEV) console.info('[analytics]', event, payload)
  const w = window as unknown as { dataLayer?: unknown[] }
  w.dataLayer = w.dataLayer || []
  w.dataLayer.push({ event, ...payload })
}

/* ---------------- in-view hook ---------------- */
export function useInViewOnce<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T | null>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [seen, threshold])
  return { ref, seen }
}

/* ---------------- cursor ---------------- */
type CursorState = { label: string }
const CursorCtx = createContext<{ set: (s: CursorState) => void; reset: () => void }>({
  set: () => {},
  reset: () => {},
})
export const useCursor = () => useContext(CursorCtx)

export function CursorProvider({ children }: { children: ReactNode }) {
  const [label, setLabel] = useState('')
  const dotRef = useRef<HTMLDivElement | null>(null)
  const ringRef = useRef<HTMLDivElement | null>(null)
  const labelRef = useRef<HTMLDivElement | null>(null)
  const [fine, setFine] = useState(false)

  useEffect(() => {
    setFine(window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReduced())
  }, [])

  useEffect(() => {
    if (!fine) return
    document.documentElement.classList.add('has-cursor')
    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    let rx = x
    let ry = y
    let raf = 0
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      if (labelRef.current) labelRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
      if (dotRef.current) dotRef.current.style.transform = `translate3d(${x - 4}px, ${y - 4}px, 0)`
    }
    const loop = () => {
      rx += (x - rx) * 0.16
      ry += (y - ry) * 0.16
      if (ringRef.current) ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [fine])

  const value = useMemo(
    () => ({
      set: (s: CursorState) => setLabel(s.label),
      reset: () => setLabel(''),
    }),
    [],
  )

  return (
    <CursorCtx.Provider value={value}>
      {children}
      {fine && (
        <>
          <div ref={ringRef} className="cursor-ring" aria-hidden />
          <div ref={dotRef} className="cursor-dot" aria-hidden />
          <div
            ref={labelRef}
            className="cursor-label"
            aria-hidden
            style={{ opacity: label ? 1 : 0, transition: 'opacity .2s' }}
          >
            {label}
          </div>
        </>
      )}
    </CursorCtx.Provider>
  )
}

/* ---------------- magnetic button ---------------- */
export function useMagnetic<T extends HTMLElement>(strength = 0.28) {
  const ref = useRef<T | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || prefersReduced()) return
    let raf = 0
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      tx = (e.clientX - (r.left + r.width / 2)) * strength
      ty = (e.clientY - (r.top + r.height / 2)) * strength
      if (!raf) raf = requestAnimationFrame(loop)
    }
    const leave = () => {
      tx = 0
      ty = 0
      if (!raf) raf = requestAnimationFrame(loop)
    }
    const loop = () => {
      cx += (tx - cx) * 0.18
      cy += (ty - cy) * 0.18
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`
      if (Math.abs(cx - tx) > 0.2 || Math.abs(cy - ty) > 0.2) raf = requestAnimationFrame(loop)
      else raf = 0
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(raf)
    }
  }, [strength])
  return ref
}

/* ---------------- text reveal ---------------- */
export function SplitReveal({
  children,
  as: Tag = 'span',
  className = '',
  delay = 0,
  wordClass = '',
}: {
  children: string
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div'
  className?: string
  delay?: number
  wordClass?: string
}) {
  const words = children.split(' ')
  return (
    <Tag className={className}>
      <span className="sr-only">{children}</span>
      <span aria-hidden className="inline">
        {words.map((w, i) => (
          <span key={`${w}-${i}`} className="inline-block overflow-hidden align-bottom pb-[0.12em]">
            <span
              className={`split-word inline-block ${wordClass}`}
              style={{
                animationDelay: `${delay + i * 0.055}s`,
              }}
            >
              {w}
              {i < words.length - 1 ? '\u00A0' : ''}
            </span>
          </span>
        ))}
      </span>
    </Tag>
  )
}

/* ---------------- count up ---------------- */
export function CountUp({ value, suffix = '', className = '' }: { value: number; suffix?: string; className?: string }) {
  const { ref, seen } = useInViewOnce<HTMLSpanElement>(0.6)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!seen) return
    if (prefersReduced()) {
      setN(value)
      return
    }
    const start = performance.now()
    const dur = 1500
    let raf = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur)
      const eased = 1 - Math.pow(1 - p, 3)
      setN(Math.round(value * eased))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, value])
  return (
    <span ref={ref} className={`tnum ${className}`}>
      {n}
      {suffix}
    </span>
  )
}

/* ---------------- utility ---------------- */
export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export function useScrollLockOnMount() {
  useEffect(() => {
    lockScroll(true)
    return () => lockScroll(false)
  }, [])
}

export function useFlyToCart() {
  return useCallback((source: HTMLElement | null, target: HTMLElement | null) => {
    if (!source || !target || prefersReduced()) return
    const from = source.getBoundingClientRect()
    const to = target.getBoundingClientRect()
    const clone = source.cloneNode(true) as HTMLElement
    const size = Math.min(from.width, from.height, 120)
    Object.assign(clone.style, {
      position: 'fixed',
      left: `${from.left + from.width / 2 - size / 2}px`,
      top: `${from.top + from.height / 2 - size / 2}px`,
      width: `${size}px`,
      height: `${size}px`,
      zIndex: '140',
      pointerEvents: 'none',
      borderRadius: '50%',
      overflow: 'hidden',
      margin: '0',
    })
    document.body.appendChild(clone)
    const sx = from.left + from.width / 2
    const sy = from.top + from.height / 2
    const ex = to.left + to.width / 2
    const ey = to.top + to.height / 2
    const cx = (sx + ex) / 2 + (sx < ex ? -60 : 60)
    const cy = Math.min(sy, ey) - 140
    const frames: Keyframe[] = []
    for (let i = 0; i <= 16; i++) {
      const t = i / 16
      const x = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * ex
      const y = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * ey
      frames.push({
        transform: `translate3d(${x - sx}px, ${y - sy}px, 0) scale(${1 - t * 0.72}) rotate(${t * 220}deg)`,
        opacity: i > 13 ? 0.2 : 1,
        offset: t,
      })
    }
    const anim = clone.animate(frames, { duration: 720, easing: 'cubic-bezier(.5,0,.2,1)' })
    anim.onfinish = () => {
      clone.remove()
      target.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.35) rotate(-6deg)' },
          { transform: 'scale(.92)' },
          { transform: 'scale(1)' },
        ],
        { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' },
      )
    }
  }, [])
}
