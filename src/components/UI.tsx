import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import ProductArt from './ProductArt'
import { formatINR, type Product } from '../data/products'
import { cn, prefersReduced, useCursor, useInViewOnce, useMagnetic } from '../lib/motion'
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
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <span
            className="block"
            style={{
              transform: seen ? 'translateY(0)' : 'translateY(108%)',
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
export function ProductCard({ product, index = 0, compact = false }: { product: Product; index?: number; compact?: boolean }) {
  const [hover, setHover] = useState(false)
  const ref = useRef<HTMLAnchorElement | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const cursor = useCursor()
  const { add } = useCart()
  const btnRef = useMagnetic<HTMLButtonElement>(0.18)

  const onMove = (e: PointerEvent) => {
    const el = cardRef.current
    if (!el || prefersReduced()) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    el.style.setProperty('--mx', `${px * 100}%`)
    el.style.setProperty('--my', `${py * 100}%`)
    el.style.transform = `perspective(900px) rotateY(${(px - 0.5) * 7}deg) rotateX(${(0.5 - py) * 6}deg) translateY(-4px)`
  }
  const onLeave = () => {
    setHover(false)
    cursor.reset()
    const el = cardRef.current
    if (el) el.style.transform = 'perspective(900px) rotateY(0) rotateX(0) translateY(0)'
  }

  return (
    <article className="group relative">
      <div
        ref={cardRef}
        onPointerMove={onMove}
        onPointerEnter={() => {
          setHover(true)
          cursor.set({ label: 'View' })
        }}
        onPointerLeave={onLeave}
        className="relative transition-transform duration-500"
        style={{ transitionTimingFunction: 'var(--ease-out-expo)', willChange: 'transform' }}
      >
        <Link
          ref={ref}
          to={`/product/${product.slug}`}
          className="block"
          aria-label={`${product.title}, ${formatINR(product.price)}`}
        >
          <div className="arch sheen relative aspect-[4/5] overflow-hidden bg-ganache">
            <div
              className="art-layer absolute inset-0"
              style={{
                opacity: hover && !prefersReduced() ? 0 : 1,
                transform: hover && !prefersReduced() ? 'scale(1.04)' : 'scale(1)',
                transition: 'opacity .6s var(--ease-out-expo), transform 1s var(--ease-out-expo)',
              }}
            >
              <ProductArt art={product.art} accent={product.accent} />
            </div>
            <div
              className="art-layer absolute inset-0"
              style={{
                opacity: hover && !prefersReduced() ? 1 : 0,
                transform: hover && !prefersReduced() ? 'scale(1)' : 'scale(1.06)',
                transition: 'opacity .6s var(--ease-out-expo), transform 1.1s var(--ease-out-expo)',
                background: 'linear-gradient(160deg,#2b1a10,#1b100a)',
              }}
            >
              <ProductArt art={product.art} accent={product.accent} variant="open" />
            </div>

            {/* top meta */}
            <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
              <span className="rounded-full bg-cocoa/55 px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.14em] text-cream/85 backdrop-blur-sm">
                {product.collection}
              </span>
              {product.diet.includes('vegetarian') && (
                <span
                  className="grid h-5 w-5 place-items-center rounded-[3px] border border-[#2f7d3a] bg-cream/90"
                  title="Vegetarian"
                  aria-label="Vegetarian"
                >
                  <span className="h-2 w-2 rounded-full bg-[#2f7d3a]" />
                </span>
              )}
            </div>

            {/* quick add */}
            <div
              className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2"
              style={{
                transform: hover && !prefersReduced() ? 'translateY(0)' : 'translateY(12px)',
                opacity: hover && !prefersReduced() ? 1 : 0,
                transition: 'all .45s var(--ease-out-expo)',
              }}
            >
              <button
                ref={btnRef}
                onClick={(e) => {
                  e.preventDefault()
                  add(product, 1)
                }}
                className="btn flex-1 !min-h-[42px] !text-[0.72rem]"
                tabIndex={hover ? 0 : -1}
              >
                Quick add · {formatINR(product.price)}
              </button>
            </div>
          </div>
        </Link>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[0.95rem] font-semibold leading-snug">
            <Link to={`/product/${product.slug}`} className="link-u">
              {product.title}
            </Link>
          </h3>
          <p className="mt-1 text-[0.74rem] opacity-55">{product.subtitle}</p>
          {!compact && (
            <p className="mt-1.5 text-[0.7rem] opacity-45">
              {product.cocoa ? `${product.cocoa}% cocoa · ` : ''}
              {product.weight}
            </p>
          )}
        </div>
        <div className="text-right">
          <p className="tnum text-[0.9rem] font-semibold">{formatINR(product.price)}</p>
          {product.compareAt && (
            <p className="tnum text-[0.7rem] opacity-40 line-through">{formatINR(product.compareAt)}</p>
          )}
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
