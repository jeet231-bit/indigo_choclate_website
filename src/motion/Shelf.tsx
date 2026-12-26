import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { dietBadges, formatINR, products as allProducts, type Product } from '../data/products'
import { site } from '../data/site'
import { useCart } from '../store/cart'
import { ProductCard } from '../components/UI'
import ProductArt from '../components/ProductArt'
import { useFlyToCart, cn } from '../lib/motion'
import { useMotionTier, useIsCoarsePointer } from './useMotionTier'

const ShelfCanvas = lazy(() => import('./Shelf3D').then((m) => ({ default: m.ShelfCanvas })))

/**
 * Phase 3 — the 3D shelf.
 *
 * full  → one lazy R3F canvas. Drag/wheel move the rail with inertia, hover
 *         tilts, click flies the bar to centre, spins it once, peels a foil
 *         corner and opens the side panel. Keyboard: ←/→ move, Enter opens.
 * lite  → CSS 3D carousel (native swipe), same panel, 2D foil fold.
 * static→ the existing product grid.
 */

const SHELF_PRODUCTS = allProducts.slice(0, 9)

export function ShelfSection() {
  const { tier } = useMotionTier()
  const [grid, setGrid] = useState(tier === 'static')
  const [openId, setOpenId] = useState<string | null>(null)

  useEffect(() => {
    if (tier === 'static') setGrid(true)
  }, [tier])

  const open = SHELF_PRODUCTS.find((p) => p.id === openId) ?? null

  return (
    <section id="collections" className="relative bg-cocoa pad-x py-20 md:py-28">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow mb-4">Four houses of flavour</p>
            <h2 className="display h-section">
              Signature <em className="em">collections</em>
            </h2>
          </div>
          <div className="flex max-w-[34ch] flex-col items-start gap-3">
            <p className="text-[0.82rem] leading-relaxed text-milk/60">
              {tier === 'static'
                ? 'A short table of what we make.'
                : 'Drag the rail, or use ← → then Enter. Each collection has its own fruit note, its own temperament.'}
            </p>
            <button
              type="button"
              onClick={() => setGrid((g) => !g)}
              className="chip chip-dark"
              aria-pressed={grid}
            >
              {grid ? 'View as shelf' : 'View as grid'}
            </button>
          </div>
        </div>

        <div className="mt-10">
          {grid || tier === 'static' ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
              {SHELF_PRODUCTS.slice(0, 6).map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          ) : tier === 'full' ? (
            <Suspense
              fallback={
                <div className="grid h-[46vh] min-h-[320px] place-items-center md:h-[56vh]">
                  <p className="text-[0.62rem] uppercase tracking-[0.2em] text-milk/30">Lifting the shelf…</p>
                </div>
              }
            >
              <ShelfCanvas products={SHELF_PRODUCTS} onOpen={(p) => setOpenId(p.id)} activeId={openId} />
            </Suspense>
          ) : (
            <ShelfCarousel products={SHELF_PRODUCTS} onOpen={(p) => setOpenId(p.id)} activeId={openId} />
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-cream/12 pt-5">
          <p className="text-[0.7rem] uppercase tracking-[0.14em] text-milk/35">
            Wrapped and dated by hand in Kochi
          </p>
          <Link to="/shop" className="text-[0.8rem] text-milk/70 link-u">
            See the full table →
          </Link>
        </div>
      </div>

      <ShelfPanel product={open} onClose={() => setOpenId(null)} />
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* lite tier                                                           */
/* ------------------------------------------------------------------ */

function ShelfCarousel({
  products,
  onOpen,
  activeId,
}: {
  products: Product[]
  onOpen: (p: Product) => void
  activeId: string | null
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const coarse = useIsCoarsePointer()

  const tilt = useCallback(() => {
    const host = ref.current
    if (!host) return
    const mid = host.scrollLeft + host.clientWidth / 2
    Array.from(host.querySelectorAll<HTMLElement>('[data-card]')).forEach((card) => {
      const c = card.offsetLeft + card.offsetWidth / 2
      const p = Math.max(-1, Math.min(1, (c - mid) / (host.clientWidth * 0.62)))
      card.style.transform = `perspective(900px) rotateY(${p * -16}deg) translateZ(${-Math.abs(p) * 60}px) scale(${1 - Math.abs(p) * 0.08})`
      card.style.opacity = String(1 - Math.abs(p) * 0.45)
    })
  }, [])

  useEffect(() => {
    const host = ref.current
    if (!host) return
    let raf = 0
    const loop = () => {
      tilt()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [tilt])

  return (
    <div>
      <div
        ref={ref}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4"
        style={{ perspective: '1000px', scrollBehavior: coarse ? 'auto' : 'smooth' }}
      >
        {products.map((p, i) => {
          const isBox = p.art === 'bonbons' || p.art === 'hamper' || p.art === 'corporate'
          return (
            <button
              key={p.id}
              data-card
              onClick={() => onOpen(p)}
              className="group relative w-[74vw] max-w-[300px] shrink-0 snap-start text-left transition-transform duration-300 sm:w-[260px]"
              style={{ transformStyle: 'preserve-3d' }}
              aria-label={`${p.title}, ${formatINR(p.price)}. Open details.`}
            >
              <div
                className={cn(
                  'relative overflow-hidden rounded-[16px] border border-cream/12',
                  isBox ? 'aspect-[5/4]' : 'aspect-[4/5]',
                )}
                style={{ background: 'linear-gradient(160deg,#3a2418,#1a0f09)' }}
              >
                <ProductArt art={p.art} accent={p.accent} />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cocoa/70 via-transparent to-transparent" />
                <span className="absolute left-3 top-3 text-[0.56rem] uppercase tracking-[0.16em] text-cream/60">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {activeId === p.id && (
                  <span className="absolute inset-x-0 bottom-0 bg-gold/90 py-1 text-center text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-cocoa">
                    Open below
                  </span>
                )}
              </div>
              <p className="mt-3 text-[0.92rem] font-semibold text-cream">{p.title}</p>
              <p className="mt-0.5 flex items-baseline justify-between text-[0.72rem] text-milk/55">
                <span>{p.weight}</span>
                <span className="tnum text-cream/85">{formatINR(p.price)}</span>
              </p>
            </button>
          )
        })}
      </div>
      <p className="mt-1 text-[0.6rem] uppercase tracking-[0.16em] text-milk/30">Swipe the rail · tap to open</p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* side panel (all tiers)                                              */
/* ------------------------------------------------------------------ */

function VegMark({ light = false }: { light?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-[0.6rem] uppercase tracking-[0.12em]',
        light ? 'text-cocoa/65' : 'text-milk/60',
      )}
      title="Vegetarian"
    >
      <span
        className="grid h-3.5 w-3.5 place-items-center border"
        style={{ borderColor: '#3f8f4a' }}
        aria-hidden
      >
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: '#3f8f4a' }} />
      </span>
      Veg
    </span>
  )
}

function ShelfPanel({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { add, openDrawer } = useCart()
  const fly = useFlyToCart()
  const artRef = useRef<HTMLDivElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!product) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [product, onClose])

  if (!product) return null
  const badges = dietBadges(product)

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-end md:items-stretch" role="dialog" aria-modal="true" aria-label={product.title}>
      <button
        type="button"
        aria-label="Close product panel"
        onClick={onClose}
        className="absolute inset-0 bg-cocoa-deep/70 backdrop-blur-[2px]"
        tabIndex={-1}
      />
      <div
        className="relative flex max-h-[88svh] w-full flex-col overflow-y-auto rounded-t-[24px] border border-cream/12 bg-[#241509] p-5 shadow-2xl md:max-h-none md:w-[420px] md:rounded-none md:rounded-l-[24px] md:border-y-0 md:border-r-0 md:p-8"
        style={{ animation: 'panelIn .5s var(--ease-out-expo)' }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow !text-gold/80">{product.collection}</p>
            <h3 className="display mt-2 text-[clamp(1.5rem,2.6vw,2rem)] leading-tight text-cream">{product.title}</h3>
            <p className="mt-1 text-[0.82rem] text-milk/60">{product.subtitle}</p>
          </div>
          <button
            ref={closeRef}
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-cream/20 text-cream/70 transition-colors hover:border-gold hover:text-gold"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div
          ref={artRef}
          className="relative mt-5 aspect-[4/3] overflow-hidden rounded-[16px] border border-gold/20"
          style={{ background: 'linear-gradient(150deg,#3a2418,#1a0f09)' }}
        >
          <ProductArt art={product.art} accent={product.accent} />
          <span className="absolute right-3 top-3 rounded bg-cocoa/70 px-2 py-1 text-[0.5rem] uppercase tracking-[0.14em] text-cream/60">
            Cacao &amp; sugar
          </span>
        </div>

        <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-cream/12 pt-4 text-[0.74rem]">
          <div>
            <dt className="text-[0.56rem] uppercase tracking-[0.14em] text-milk/40">Cocoa</dt>
            <dd className="mt-1 text-cream/85">{product.cocoa != null ? `${product.cocoa}%` : '—'}</dd>
          </div>
          <div>
            <dt className="text-[0.56rem] uppercase tracking-[0.14em] text-milk/40">Weight</dt>
            <dd className="mt-1 text-cream/85">{product.weight}</dd>
          </div>
          <div>
            <dt className="text-[0.56rem] uppercase tracking-[0.14em] text-milk/40">Price</dt>
            <dd className="tnum mt-1 text-cream">{formatINR(product.price)}</dd>
          </div>
        </dl>

        <p className="mt-1 text-[0.62rem] text-milk/35">Inclusive of GST · {site.gstRate * 100}%</p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <VegMark />
          {badges.map((b) => (
            <span key={b} className="rounded-full border border-cream/18 px-2 py-0.5 text-[0.58rem] uppercase tracking-[0.1em] text-milk/60">
              {b}
            </span>
          ))}
        </div>

        <p className="mt-3 text-[0.76rem] leading-relaxed text-milk/55">{product.allergens}</p>
        <p className="mt-1 text-[0.72rem] text-milk/40">{product.notes.join(' · ')}</p>

        <div className="mt-6 flex flex-col gap-2">
          {product.isBuildable ? (
            <Link to="/gifting" className="btn w-full">Build your box</Link>
          ) : (
          <button
            className="btn w-full"
            onClick={() => {
              const cart = document.getElementById('cart-button')
              fly(artRef.current, cart)
              add(product)
              openDrawer()
              onClose()
            }}
          >
            Add to cart · {formatINR(product.price)}
          </button>
          )}
          <Link to={`/product/${product.slug}`} className="btn btn-outline w-full justify-center">
            View details
          </Link>
        </div>
      </div>
    </div>
  )
}
