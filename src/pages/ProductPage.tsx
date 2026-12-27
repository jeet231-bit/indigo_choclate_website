import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { dietBadges, formatINR, getProduct, products } from '../data/products'
import { site } from '../data/site'
import { business } from '../content/business'
import ProductArt from '../components/ProductArt'
import { Accordion, HeatSafeBadge, MaskLines, ProductCard, QuantityStepper, Reveal, VegMark } from '../components/UI'
import { PageMeta } from '../lib/seo'
import NotFound from './NotFound'
import { cn, prefersReduced, track, useCursor, useFlyToCart } from '../lib/motion'
import { useCart } from '../store/cart'

const zoneFromPincode = (pin: string) => {
  if (!/^[1-9][0-9]{5}$/.test(pin)) return null
  const first = pin[0]
  const map: Record<string, { zone: string; days: string }> = {
    '6': { zone: 'Kerala & South', days: '1–2 days' },
    '5': { zone: 'Karnataka, Telangana & AP', days: '2–3 days' },
    '4': { zone: 'Maharashtra & Goa', days: '2–4 days' },
    '3': { zone: 'Gujarat & Rajasthan', days: '3–5 days' },
    '1': { zone: 'Delhi NCR & Punjab', days: '3–5 days' },
    '2': { zone: 'Uttar Pradesh & Uttarakhand', days: '3–6 days' },
    '7': { zone: 'West Bengal & North-East', days: '4–6 days' },
    '8': { zone: 'Bihar & Jharkhand', days: '4–6 days' },
    '9': { zone: 'Armed forces / special', days: '5–7 days' },
  }
  return map[first] ?? null
}

export default function ProductPage() {
  const { slug = '' } = useParams()
  const product = getProduct(slug)
  const { add } = useCart()
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')
  const [showNote, setShowNote] = useState(false)
  const [pin, setPin] = useState('')
  const [pinResult, setPinResult] = useState<null | { zone: string; days: string } | 'invalid'>(null)
  const [zoom, setZoom] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const [tab, setTab] = useState<'wrapped' | 'open'>('wrapped')
  const artRef = useRef<HTMLDivElement | null>(null)
  const cursor = useCursor()
  const fly = useFlyToCart()

  useEffect(() => {
    setQty(1)
    setNote('')
    setTab('wrapped')
    setPinResult(null)
  }, [slug])

  useEffect(() => {
    if (product) track('view_item', { item_id: product.id, item_name: product.title, value: product.price, currency: 'INR' })
  }, [product])

  if (!product) return <NotFound />

  // same collection first, topped up from the rest so there are always three
  const others = products.filter((p) => p.id !== product.id)
  const also = [
    ...others.filter((p) => p.collection === product.collection),
    ...others.filter((p) => p.collection !== product.collection),
  ].slice(0, 3)
  const gstPart = Math.round((product.price * site.gstRate) / (1 + site.gstRate))

  const onAdd = () => {
    const target = document.getElementById('cart-button')
    fly(artRef.current, target)
    add(product, qty, note.trim() || undefined)
  }

  const gallery = [
    { art: product.art, tag: 'Wrapped' },
    { art: product.art, tag: 'Unwrapped' },
    { art: 'bonbons' as const, tag: 'Detail' },
  ]

  return (
    <>
      <PageMeta title={`${product.title} — ${product.weight}`} description={product.description} />

      <div className="bg-cream text-cocoa on-cream">
        {/* breadcrumb */}
        <div className="pad-x pt-[calc(var(--header-h)+1.6rem)]">
          <nav className="shell flex items-center gap-2 text-[0.7rem] text-cocoa/45" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-cocoa">Home</Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-cocoa">Shop</Link>
            <span>/</span>
            <span className="text-cocoa/70">{product.title}</span>
          </nav>
        </div>

        <section className="pad-x pb-16 pt-8 md:pb-24">
          <div className="shell grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
            {/* gallery */}
            <div>
              <div
                ref={artRef}
                className="arch-deep relative aspect-[4/5] overflow-hidden bg-ganache"
                onPointerMove={(e) => {
                  if (prefersReduced()) return
                  const r = e.currentTarget.getBoundingClientRect()
                  const px = ((e.clientX - r.left) / r.width) * 100
                  const py = ((e.clientY - r.top) / r.height) * 100
                  setOrigin(`${px}% ${py}%`)
                }}
                onPointerEnter={() => {
                  setZoom(true)
                  cursor.set({ label: 'Zoom' })
                }}
                onPointerLeave={() => {
                  setZoom(false)
                  cursor.reset()
                }}
                onClick={() => setZoom((z) => !z)}
                role="button"
                tabIndex={0}
                aria-label="Toggle image zoom"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setZoom((z) => !z)
                  }
                }}
                onTouchStart={(e) => {
                  const x = e.touches[0].clientX
                  const el = e.currentTarget
                  const onEnd = (ev: TouchEvent) => {
                    const dx = ev.changedTouches[0].clientX - x
                    if (Math.abs(dx) > 40) setTab(dx < 0 ? 'open' : 'wrapped')
                    el.removeEventListener('touchend', onEnd)
                  }
                  el.addEventListener('touchend', onEnd)
                }}
              >
                <div
                  className="absolute inset-0"
                  style={{
                    transform: zoom ? 'scale(1.55)' : 'scale(1)',
                    transformOrigin: origin,
                    transition: zoom ? 'transform .25s ease-out' : 'transform .7s var(--ease-out-expo)',
                  }}
                >
                  <ProductArt
                    bleed
                    art={tab === 'wrapped' ? product.art : gallery[1].art}
                    accent={product.accent}
                    variant={tab === 'open' ? 'open' : 'wrapped'}
                  />
                </div>
                <span className="absolute left-1/2 top-6 -translate-x-1/2 whitespace-nowrap rounded-full bg-cocoa/50 px-3 py-1 text-[0.6rem] uppercase tracking-[0.14em] text-cream/85 backdrop-blur-sm">
                  {product.collection}
                </span>
                <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-cocoa/45 p-1 backdrop-blur-sm">
                  {(['wrapped', 'open'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={(e) => {
                        e.stopPropagation()
                        setTab(t)
                      }}
                      className={cn(
                        'rounded-full px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.12em] transition-colors',
                        tab === t ? 'bg-cream text-cocoa' : 'text-cream/70 hover:text-cream',
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3">
                {gallery.map((g, i) => (
                  <button
                    key={i}
                    onClick={() => setTab(i === 1 ? 'open' : 'wrapped')}
                    className={cn(
                      'relative aspect-square overflow-hidden rounded-[12px] border-2 bg-ganache transition-colors',
                      (i === 1 ? tab === 'open' : tab === 'wrapped') ? 'border-cocoa' : 'border-transparent',
                    )}
                    aria-label={`View ${g.tag.toLowerCase()} image`}
                  >
                    <ProductArt art={g.art} accent={product.accent} variant={i === 1 ? 'open' : 'wrapped'} />
                  </button>
                ))}
              </div>
            </div>

            {/* buy panel */}
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
              <div className="flex flex-wrap items-center gap-2">
                <VegMark />
                {dietBadges(product).map((b) => (
                  <span key={b} className="rounded-full border border-cocoa/25 px-2.5 py-1 text-[0.64rem] text-cocoa/75">
                    {b}
                  </span>
                ))}
              </div>

              <MaskLines
                as="h1"
                lines={[product.title]}
                className="display mt-4 text-[clamp(2.1rem,4.4vw,3.4rem)] leading-[0.96]"
              />
              <p className="mt-3 text-[0.92rem] text-cocoa/60">{product.subtitle}</p>

              <div className="mt-5 flex items-end gap-3">
                <span className="display tnum text-[2rem] leading-none">{formatINR(product.price)}</span>
                {product.compareAt && (
                  <span className="tnum pb-1 text-[0.9rem] text-cocoa/40 line-through">{formatINR(product.compareAt)}</span>
                )}
                <span className="pb-1 text-[0.7rem] text-cocoa/45">incl. GST · {product.weight}</span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {product.notes.map((n) => (
                  <span key={n} className="rounded-full border border-cocoa/20 px-3 py-1.5 text-[0.7rem] text-cocoa/70">
                    {n}
                  </span>
                ))}
              </div>

              <p className="mt-6 max-w-[46ch] text-[0.9rem] leading-relaxed text-cocoa/72">{product.description}</p>

              {product.isBuildable ? (
                <div className="mt-7">
                  <Link to="/gifting" className="btn w-full !min-h-[48px]" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>
                    Choose your pieces
                  </Link>
                  <p className="mt-2 text-[0.72rem] text-cocoa/55">
                    Four, nine or sixteen pieces, with a note if you like.
                  </p>
                </div>
              ) : (
              <>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <QuantityStepper value={qty} onChange={setQty} />
                <button onClick={onAdd} className="btn flex-1 !min-h-[48px]" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>
                  Add to cart · {formatINR(product.price * qty)}
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <button
                  onClick={() => setShowNote((v) => !v)}
                  className="text-[0.76rem] text-cocoa/65 underline decoration-cocoa/25 underline-offset-4 hover:text-cocoa"
                  aria-expanded={showNote}
                >
                  {showNote ? 'Hide gift note' : 'Add a gift note'}
                </button>
                <span className="text-[0.7rem] text-cocoa/45">Ships in 48 hours</span>
              </div>
              {showNote && (
                <div className="mt-3">
                  <label htmlFor="gift-note" className="sr-only">
                    Gift note
                  </label>
                  <textarea
                    id="gift-note"
                    rows={3}
                    maxLength={180}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="A line for the card — we will write it by hand."
                    className="field resize-none"
                  />
                  <p className="mt-1 text-right text-[0.66rem] text-cocoa/40 tnum">{note.length}/180</p>
                </div>
              )}
              </>
              )}

              {/* pincode */}
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const r = zoneFromPincode(pin)
                  setPinResult(r ?? 'invalid')
                }}
                className="mt-6 rounded-xl border border-cocoa/16 p-4"
              >
                <label htmlFor="pincode" className="field-label">
                  Check delivery to your pincode
                </label>
                <div className="flex gap-2">
                  <input
                    id="pincode"
                    inputMode="numeric"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    value={pin}
                    onChange={(e) => {
                      setPin(e.target.value.replace(/\D/g, ''))
                      setPinResult(null)
                    }}
                    placeholder="682001"
                    className="field !min-h-[42px] flex-1"
                  />
                  <button className="btn !min-h-[42px] shrink-0 !px-4 !text-[0.74rem]" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>
                    Check
                  </button>
                </div>
                <div aria-live="polite" className="min-h-[20px]">
                  {pinResult === 'invalid' && (
                    <p className="mt-2 text-[0.74rem] text-raspberry">That does not look like a 6-digit Indian pincode. Try again.</p>
                  )}
                  {pinResult && pinResult !== 'invalid' && (
                    <p className="mt-2 text-[0.74rem] text-cocoa/70">
                      <span className="font-semibold">{pinResult.zone}</span> · arrives in {pinResult.days} · insulated packing.
                    </p>
                  )}
                </div>
              </form>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <HeatSafeBadge tone="light" />
                {business.fssaiLicence ? (
                  <span className="text-[0.68rem] text-cocoa/45">FSSAI {business.fssaiLicence}</span>
                ) : null}
              </div>

              <div className="mt-6 border-t border-cocoa/14 pt-2">
                <Accordion
                  items={[
                    { q: 'Ingredients & allergens', a: <><p>{product.ingredients}</p><p className="mt-2 font-semibold text-cocoa/85">{product.allergens}</p><p className="mt-2">Allergen card included in every box.</p></> },
                    { q: 'Weight, shelf life & storage', a: <p>{product.weight}{product.pieces ? ` · ${product.pieces} pieces` : ''}. {product.shelfLife}. {product.storage}</p> },
                    { q: 'Cocoa & origin', a: <p>{product.cocoa ? `${product.cocoa}% cocoa solids. ` : ''}Cocoa from {site.origin}. HSN {product.hsn} · GST 18% included in the price.</p> },
                    { q: 'Shipping, heat & returns', a: <p>Pan-India in 2–5 working days, free over {formatINR(site.freeShippingThreshold)}. Chocolate ships with a cool pack; if it arrives softened, chill for 20 minutes before opening. Perishable food is non-returnable unless damaged or incorrect.</p> },
                  ]}
                />
              </div>

              <div className="mt-6 rounded-xl bg-cocoa/5 p-4 text-[0.72rem] leading-relaxed text-cocoa/60">
                <p className="mb-1 font-semibold text-cocoa/80">A note on summer shipping</p>
                We pause dispatch to some pincodes above 38°C. If your order cannot travel safely, we will email you
                with a date rather than ship it anyway.
              </div>
            </div>
          </div>
        </section>

        {/* pairings */}
        <section className="pad-x pb-24">
          <div className="shell">
            <div className="flex items-end justify-between gap-4 border-t border-cocoa/14 pt-8">
              <div>
                <p className="eyebrow !text-cocoa/50">Pairs well with</p>
                <h2 className="display mt-2 text-[clamp(1.8rem,3.4vw,2.6rem)]">Three more for the box</h2>
              </div>
              <Link to="/shop" className="text-[0.78rem] font-semibold underline underline-offset-4">
                All chocolate
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-6">
              {also.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} compact />
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* mobile sticky add */}
      <div className="mobile-addbar">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.76rem] font-semibold text-cream">{product.title}</p>
            <p className="tnum text-[0.72rem] text-gold">{formatINR(product.price * qty)}</p>
          </div>
          {product.isBuildable ? (
            <Link to="/gifting" className="btn !min-h-[44px] shrink-0 !px-5 !text-[0.76rem]">
              Choose pieces
            </Link>
          ) : (
            <button onClick={onAdd} className="btn !min-h-[44px] shrink-0 !px-5 !text-[0.76rem]">
              Add to cart
            </button>
          )}
        </div>
      </div>
      <div className="h-16 min-[861px]:hidden" />
    </>
  )
}
