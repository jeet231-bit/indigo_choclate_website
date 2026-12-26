import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { StudioImage } from './StudioImage'
import { formatINR, type Product } from '../data/products'
import { cn, prefersReduced, useCursor, useInViewOnce } from '../lib/motion'
import { useCart } from '../store/cart'

/* ---------------- reveal ---------------- */
export function Reveal({
  children,
  delay = 0,
  y = 26,
  className = '',
  once = true,
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  once?: boolean
}) {
  const { ref, seen } = useInViewOnce<HTMLDivElement>(0.12)
  const reduce = prefersReduced()
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: seen ? 1 : 0,
        transform: seen || reduce ? 'none' : `translateY(${y}px)`,
        transition: `opacity .9s var(--ease-out-expo) ${delay}s, transform 1s var(--ease-out-expo) ${delay}s`,
      }}
    >
      {children}
    </div>
  )
}

/* ---------------- masked line reveal ---------------- */
export function MaskLines({
  lines,
  className = '',
  as: Tag = 'h2',
  delay = 0,
}: {
  lines: (string | ReactNode)[]
  className?: string
  as?: 'h1' | 'h2' | 'h3' | 'p'
  delay?: number
}) {
  const { ref, seen } = useInViewOnce<HTMLDivElement>(0.2)
  return (
    <Tag className={className} ref={ref as never}>
      {lines.map((l, i) => (
        // the mask is padded below the baseline so g, y and p are not cut; the margin gives the space back
        <span key={i} className="-mb-[0.16em] block overflow-hidden pb-[0.24em] pr-[0.06em]">
          <span
            className="block"
            style={{
              transform: seen ? 'translateY(0)' : 'translateY(140%)',
              filter: seen ? 'blur(0)' : 'blur(6px)',
              transition: `transform 1.05s var(--ease-out-expo) ${delay + i * 0.08}s, filter .9s ease ${delay + i * 0.08}s`,
            }}
          >
            {l}
          </span>
        </span>
      ))}
    </Tag>
  )
}

/* ---------------- marquee ---------------- */
export function Marquee({
  items,
  className = '',
  duration = 44,
  outline = true,
  reverse = false,
}: {
  items: string[]
  className?: string
  duration?: number
  outline?: boolean
  reverse?: boolean
}) {
  const [paused, setPaused] = useState(false)
  const row = (
    <div className="flex shrink-0 items-center">
      {items.map((it, i) => (
        <span key={`${it}-${i}`} className="flex shrink-0 items-center">
          <span
            className={cn(
              'display whitespace-nowrap px-6 text-[clamp(2.6rem,6.2vw,5.4rem)] leading-none',
              outline ? 'outline-type' : 'text-cream',
            )}
          >
            {it}
          </span>
          <span className="text-gold/70" aria-hidden>
            ✦
          </span>
        </span>
      ))}
    </div>
  )
  return (
    <div
      className={cn('overflow-hidden', className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="marquee-track"
        style={{
          animation: `marquee ${duration}s linear infinite ${reverse ? 'reverse' : 'normal'}`,
          animationPlayState: paused ? 'paused' : 'running',
        }}
      >
        {row}
        {row}
      </div>
      <span className="sr-only">{items.join(', ')}</span>
    </div>
  )
}

/* ---------------- section heading ---------------- */
export function SectionHead({
  kicker,
  title,
  aside,
  className = '',
  narrow = false,
}: {
  kicker: string
  title: ReactNode
  aside?: ReactNode
  className?: string
  narrow?: boolean
}) {
  return (
    <div className={cn('flex flex-col gap-6 md:flex-row md:items-end md:justify-between', className)}>
      <div className={narrow ? 'max-w-[22ch]' : ''}>
        <p className="eyebrow mb-4">{kicker}</p>
        <MaskLines lines={typeof title === 'string' ? [title] : [title]} className="display h-section" />
      </div>
      {aside && <div className="max-w-[38ch] text-[0.88rem] leading-relaxed opacity-70">{aside}</div>}
    </div>
  )
}

/* ---------------- product card ---------------- */
/** Indian veg mark: green square, green dot. Fixed 14px on every card. */
export function VegDot() {
  return (
    <span
      className="grid h-3.5 w-3.5 shrink-0 place-items-center rounded-[2px] border border-[#2f7d3a] bg-cream"
      title="Vegetarian"
      role="img"
      aria-label="Vegetarian"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#2f7d3a]" />
    </span>
  )
}

export function ProductCard({ product, index = 0, compact = false }: { product: Product; index?: number; compact?: boolean }) {
  const archRef = useRef<HTMLDivElement | null>(null)
  const layerRef = useRef<HTMLDivElement | null>(null)
  const cursor = useCursor()
  const { add } = useCart()
  const [added, setAdded] = useState(false)

  const href = `/product/${product.slug}`
  const meta = [product.cocoa != null ? `${product.cocoa}%` : null, product.weight || null].filter(Boolean).join(' · ')

  const quickAdd = () => {
    add(product, 1)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1400)
  }

  // desktop hover: image lifts 4px, the product turns ≤2° toward the cursor
  const onEnter = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    cursor.set({ label: 'View' })
    if (!prefersReduced() && archRef.current) archRef.current.style.transform = 'translateY(-4px)'
  }
  const onMove = (e: PointerEvent) => {
    const el = archRef.current
    if (e.pointerType !== 'mouse' || !el || !layerRef.current || prefersReduced()) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const deg = Math.max(-2, Math.min(2, px * 4))
    layerRef.current.style.transform = `rotate(${deg.toFixed(2)}deg)`
  }
  const onLeave = () => {
    cursor.reset()
    if (archRef.current) archRef.current.style.transform = ''
    if (layerRef.current) layerRef.current.style.transform = ''
  }

  return (
    <article className="group relative mx-auto w-full max-w-[340px]">
      <div
        ref={archRef}
        onPointerEnter={onEnter}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="relative transition-transform duration-500"
        style={{ transitionTimingFunction: 'var(--ease-out-expo)' }}
      >
        <Link to={href} className="block" aria-label={`${product.title}, ${formatINR(product.price)}`}>
          <div className="arch relative aspect-[4/5] overflow-hidden">
            <StudioImage product={product} layerRef={layerRef} />
          </div>
        </Link>

        {/* desktop: pill fades in on hover (and on keyboard focus) */}
        {product.isBuildable ? (
          <Link
            to="/gifting"
            className="absolute bottom-3 right-3 inline-flex min-h-[36px] items-center whitespace-nowrap rounded-full bg-cream px-4 text-[0.72rem] font-semibold text-cocoa shadow-[0_6px_16px_-6px_rgba(0,0,0,0.55)] hover:bg-gold"
          >
            Build a box
          </Link>
        ) : (
        <>
        <button
          type="button"
          onClick={quickAdd}
          className="absolute bottom-3 left-1/2 hidden min-h-[40px] -translate-x-1/2 translate-y-2 items-center whitespace-nowrap rounded-full bg-cream px-5 text-[0.74rem] font-semibold text-cocoa opacity-0 shadow-[0_8px_20px_-8px_rgba(0,0,0,0.5)] transition-all duration-300 hover:bg-gold focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 [@media(hover:hover)]:inline-flex"
          aria-label={`Add ${product.title} to cart`}
        >
          {added ? 'Added ✓' : 'Add to cart'}
        </button>

        {/* touch: a small "+" at the bottom right */}
        <button
          type="button"
          onClick={quickAdd}
          className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-cream text-[1.15rem] leading-none text-cocoa shadow-[0_6px_16px_-6px_rgba(0,0,0,0.55)] active:scale-95 [@media(hover:hover)]:hidden"
          aria-label={`Add ${product.title} to cart`}
        >
          {added ? '✓' : '+'}
        </button>
        </>
        )}
      </div>

      <div className="mt-3.5">
        <div className="flex items-start justify-between gap-3">
          <h3
            className="text-[1.05rem] leading-[1.15] sm:text-[1.2rem]"
            style={{ fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}
          >
            <Link to={href} className="link-u">
              {product.title}
            </Link>
          </h3>
          <div className="shrink-0 text-right font-sans">
            <p className="tnum text-[0.92rem] font-semibold leading-tight">
              {product.compareAt ? (
                <span className="mr-1.5 hidden text-[0.72rem] font-normal line-through opacity-40 sm:inline">
                  {formatINR(product.compareAt)}
                </span>
              ) : null}
              {formatINR(product.price)}
            </p>
            {product.compareAt ? (
              <p className="tnum text-[0.66rem] line-through opacity-40 sm:hidden">{formatINR(product.compareAt)}</p>
            ) : null}
            <p className="mt-0.5 text-[0.62rem] opacity-45">GST incl.</p>
          </div>
        </div>
        {!compact && <p className="mt-1 line-clamp-1 text-[0.76rem] opacity-60">{product.subtitle}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[0.68rem]">
          {product.diet.includes('vegetarian') && <VegDot />}
          <span
            className="whitespace-nowrap rounded-full border px-2 py-0.5 text-[0.58rem] uppercase tracking-[0.12em] opacity-75"
            style={{ borderColor: 'color-mix(in srgb, currentColor 28%, transparent)' }}
          >
            {product.collection}
          </span>
          {meta ? <span className="tnum whitespace-nowrap opacity-55">{meta}</span> : null}
        </div>
      </div>
      <span className="sr-only">Item {index + 1}</span>
    </article>
  )
}

/* ---------------- quantity stepper ---------------- */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 20,
  dark = false,
}: {
  value: number
  onChange: (n: number) => void
  min?: number
  max?: number
  dark?: boolean
}) {
  const [pulse, setPulse] = useState(0)
  const step = (d: number) => {
    const next = Math.min(max, Math.max(min, value + d))
    if (next !== value) {
      onChange(next)
      setPulse((p) => p + 1)
    }
  }
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border',
        dark ? 'border-cream/25 text-cream' : 'border-cocoa/22 text-cocoa',
      )}
    >
      <button
        type="button"
        onClick={() => step(-1)}
        className="grid h-11 w-11 place-items-center text-[1rem] transition-colors hover:text-gold disabled:opacity-30"
        aria-label="Decrease quantity"
        disabled={value <= min}
      >
        −
      </button>
      <span key={pulse} className="tnum w-7 text-center text-[0.85rem] font-semibold" style={{ animation: 'tick .35s var(--ease-out-expo)' }} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => step(1)}
        className="grid h-11 w-11 place-items-center text-[1rem] transition-colors hover:text-gold disabled:opacity-30"
        aria-label="Increase quantity"
        disabled={value >= max}
      >
        +
      </button>
    </div>
  )
}

/* ---------------- badges ---------------- */
export function HeatSafeBadge({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[0.66rem]',
        tone === 'dark' ? 'border-gold/40 text-gold' : 'border-cocoa/25 text-cocoa/75',
      )}
    >
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden>
        <path d="M8 1v7M8 14a3 3 0 0 0 0-6" stroke="currentColor" strokeWidth="1.2" />
        <path d="M4 4.5A5 5 0 0 1 12 4.5" stroke="currentColor" strokeWidth="1.2" />
      </svg>
      Insulated, heat-safe packing
    </span>
  )
}

export function VegMark({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.64rem]',
        dark ? 'border-cream/25 text-cream/80' : 'border-cocoa/25 text-cocoa/75',
      )}
    >
      <span className="grid h-3 w-3 place-items-center rounded-[2px] border border-[#2f7d3a]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#2f7d3a]" />
      </span>
      Vegetarian
    </span>
  )
}

export function Price({ value, className = '' }: { value: number; className?: string }) {
  return <span className={cn('tnum', className)}>{formatINR(value)}</span>
}

/* ---------------- accordion ---------------- */
export function Accordion({ items }: { items: { q: string; a: ReactNode }[] }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="divide-y divide-cocoa/14">
      {items.map((it, i) => (
        <div key={it.q}>
          <button
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between gap-4 py-4 text-left text-[0.9rem] font-semibold"
            aria-expanded={open === i}
          >
            {it.q}
            <span className="relative h-3 w-3 shrink-0">
              <span className="absolute left-0 top-1/2 h-px w-full bg-current" />
              <span
                className="absolute left-1/2 top-0 h-full w-px bg-current transition-transform duration-400"
                style={{ transform: open === i ? 'scaleY(0)' : 'scaleY(1)' }}
              />
            </span>
          </button>
          <div
            className="grid transition-all duration-500"
            style={{
              gridTemplateRows: open === i ? '1fr' : '0fr',
              opacity: open === i ? 1 : 0,
              transitionTimingFunction: 'var(--ease-out-expo)',
            }}
          >
            <div className="overflow-hidden">
              <div className="pb-5 pr-8 text-[0.85rem] leading-relaxed opacity-70">{it.a}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
