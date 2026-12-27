import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { concept, site, whatsappHref } from '../data/site'
import { useCart } from '../store/cart'
import { cn, lockScroll, prefersReduced } from '../lib/motion'
import { useScrolled } from '../lib/seo'
import ProductArt from './ProductArt'
import { formatINR } from '../data/products'

const nav = [
  { to: '/shop', label: 'Shop' },
  { to: '/gifting', label: 'Gifting' },
  { to: '/corporate', label: 'Corporate' },
  { to: '/wholesale', label: 'Wholesale' },
  { to: '/story', label: 'Our story' },
  { to: '/contact', label: 'Contact' },
]

export function Header() {
  const { count, openDrawer } = useCart()
  const scrolled = useScrolled(30)
  const [menu, setMenu] = useState(false)
  const path = useLocation().pathname
  const cartRef = useRef<HTMLButtonElement | null>(null)

  // Pages whose first section is cream need dark header ink until the header
  // gains its own dark backdrop on scroll.
  const creamTop =
    path.startsWith('/shop') ||
    path.startsWith('/product') ||
    path.startsWith('/legal') ||
    path.startsWith('/checkout')
  const ink = creamTop && !scrolled ? 'var(--color-cocoa)' : 'var(--color-cream)'
  const inkLine = creamTop && !scrolled ? 'rgba(30,18,12,.24)' : 'rgba(246,237,225,.24)'

  useEffect(() => {
    if (!menu) return
    lockScroll(true)
    return () => lockScroll(false)
  }, [menu])

  useEffect(() => {
    setMenu(false)
  }, [path])

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-700',
          scrolled ? 'backdrop-blur-xl' : '',
        )}
        style={{
          background: scrolled
            ? 'color-mix(in srgb, var(--color-cocoa) 86%, transparent)'
            : creamTop
              ? 'color-mix(in srgb, var(--color-cream) 92%, transparent)'
              : 'transparent',
          borderBottom: scrolled
            ? '1px solid color-mix(in srgb, var(--color-gold) 20%, transparent)'
            : creamTop
              ? '1px solid rgba(30,18,12,.10)'
              : '1px solid transparent',
          ['--hdr-ink' as string]: ink,
          ['--hdr-line' as string]: inkLine,
        }}
      >
        <p className="concept-bar">
          <span>
            Kaaru is a concept store designed and built by{' '}
            <a href={concept.authorUrl} target="_blank" rel="noreferrer">
              {concept.author}
            </a>
            . It&rsquo;s not a real shop.
          </span>
        </p>
        <div className="pad-x shell flex h-[var(--bar-h)] items-center justify-between gap-6">
          <Link to="/" className="flex items-baseline gap-2 leading-none" aria-label={`${site.name} home`}>
            <span className="display text-[1.62rem] tracking-[-0.03em]" style={{ color: ink }}>{site.name}</span>
            <span className="hidden text-[0.55rem] tracking-[0.28em] uppercase text-gold/80 min-[480px]:inline">
              Chocolate Works
            </span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
            {nav.slice(0, 5).map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                style={{ color: ink }}
                className={({ isActive }) =>
                  cn(
                    'relative text-[0.79rem] font-medium tracking-[0.02em] transition-colors hover:opacity-100',
                    isActive ? 'opacity-100' : 'opacity-75',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {n.label}
                    <span
                      className="absolute -bottom-1.5 left-0 h-px bg-gold transition-all duration-500"
                      style={{ width: isActive ? '100%' : 0 }}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link to="/contact" className="hidden text-[0.79rem] opacity-70 transition-opacity hover:opacity-100 lg:block" style={{ color: ink }}>
              Contact
            </Link>
            <button
              ref={cartRef}
              id="cart-button"
              onClick={openDrawer}
              className="group relative flex h-11 items-center gap-2 rounded-full border px-4 text-[0.76rem] font-semibold transition-colors hover:border-gold hover:text-gold"
              style={{ color: ink, borderColor: inkLine }}
              aria-label={`Open cart, ${count} item${count === 1 ? '' : 's'}`}
            >
              <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden>
                <path d="M4 6h12l-1.2 10.5H5.2L4 6Z" stroke="currentColor" strokeWidth="1.3" />
                <path d="M7.4 6V4.8a2.6 2.6 0 0 1 5.2 0V6" stroke="currentColor" strokeWidth="1.3" />
              </svg>
              <span className="hidden sm:inline">Cart</span>
              <span
                key={count}
                className="tnum grid h-[20px] min-w-[20px] place-items-center rounded-full bg-gold px-1 text-[0.66rem] font-bold text-cocoa"
                style={{ animation: count > 0 && !prefersReduced() ? 'tick .45s var(--ease-out-expo)' : undefined }}
              >
                {count}
              </span>
            </button>
            <button
              onClick={() => setMenu((v) => !v)}
              className="flex h-11 w-11 items-center justify-center rounded-full border lg:hidden"
              style={{ color: ink, borderColor: inkLine }}
              aria-label={menu ? 'Close menu' : 'Open menu'}
              aria-expanded={menu}
            >
              <span className="relative block h-[9px] w-[17px]">
                <span
                  className="absolute left-0 h-px w-full bg-current transition-all duration-400"
                  style={{ top: menu ? 4 : 0, transform: menu ? 'rotate(45deg)' : 'none' }}
                />
                <span
                  className="absolute left-0 h-px w-full bg-current transition-all duration-400"
                  style={{ bottom: menu ? 4 : 0, transform: menu ? 'rotate(-45deg)' : 'none' }}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* mobile menu */}
      <div
        className="fixed inset-0 z-40 lg:hidden"
        style={{ pointerEvents: menu ? 'auto' : 'none' }}
        aria-hidden={!menu}
      >
        <div
          className="absolute inset-0 bg-cocoa-deep transition-opacity duration-500"
          style={{ opacity: menu ? 0.6 : 0 }}
          onClick={() => setMenu(false)}
        />
        <div
          className="absolute inset-x-0 top-[var(--header-h)] origin-top bg-cocoa px-6 pb-10 pt-8 transition-all duration-600"
          style={{
            transform: menu ? 'translateY(0)' : 'translateY(-16px)',
            opacity: menu ? 1 : 0,
            transitionTimingFunction: 'var(--ease-out-expo)',
            borderBottom: '1px solid color-mix(in srgb, var(--color-gold) 24%, transparent)',
          }}
        >
          <nav className="flex flex-col" aria-label="Mobile">
            {nav.map((n, i) => (
              <Link
                key={n.to}
                to={n.to}
                tabIndex={menu ? 0 : -1}
                className="display flex items-baseline justify-between border-b border-cream/10 py-4 text-[2rem] text-cream"
                style={{
                  transitionDelay: `${i * 40}ms`,
                  transform: menu ? 'none' : 'translateY(10px)',
                  opacity: menu ? 1 : 0,
                  transition: 'all .5s var(--ease-out-expo)',
                }}
              >
                {n.label}
                <span className="tnum text-[0.7rem] text-gold">0{i + 1}</span>
              </Link>
            ))}
          </nav>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/shop" tabIndex={menu ? 0 : -1} className="btn">
              Shop the collection
            </Link>
            {whatsappHref ? (
              <a href={whatsappHref} target="_blank" rel="noreferrer" tabIndex={menu ? 0 : -1} className="btn btn-outline">
                WhatsApp us
              </a>
            ) : (
              <Link to="/contact" tabIndex={menu ? 0 : -1} className="btn btn-outline">
                Talk to us
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

/* ---------------- cart drawer ---------------- */
export function CartDrawer() {
  const { isOpen, closeDrawer, lines, subtotal, freeShippingGap, setQty, remove, total, shipping } = useCart()
  const [bump, setBump] = useState(0)
  const prevCount = useRef(lines.length)
  const closeRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (lines.length > prevCount.current) setBump((b) => b + 1)
    prevCount.current = lines.length
  }, [lines.length])

  // focus moves into the cart when it opens, and back to the cart button when it closes
  const wasOpen = useRef(false)
  useEffect(() => {
    if (isOpen) closeRef.current?.focus()
    else if (wasOpen.current) document.getElementById('cart-button')?.focus({ preventScroll: true })
    wasOpen.current = isOpen
  }, [isOpen])

  const progress = Math.min(100, (subtotal / site.freeShippingThreshold) * 100)

  return (
    <div className="fixed inset-0 z-[90]" style={{ pointerEvents: isOpen ? 'auto' : 'none' }} aria-hidden={!isOpen}>
      <div
        onClick={closeDrawer}
        className="absolute inset-0 transition-opacity duration-600"
        style={{ background: 'rgba(21,12,8,.72)', backdropFilter: 'blur(4px)', opacity: isOpen ? 1 : 0 }}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        className="absolute right-0 top-0 flex h-full w-full max-w-[430px] flex-col bg-cream text-cocoa"
        style={{
          transform: isOpen ? 'translateX(0)' : 'translateX(102%)',
          // closed: no shadow (it used to bleed a dark band onto the page's right edge) and fully hidden
          visibility: isOpen ? 'visible' : 'hidden',
          transition: isOpen
            ? 'transform .72s var(--ease-out-expo), box-shadow .3s ease'
            : 'transform .72s var(--ease-out-expo), box-shadow .3s ease, visibility 0s linear .72s',
          boxShadow: isOpen ? '-30px 0 80px rgba(0,0,0,.25)' : 'none',
        }}
      >
        <div className="flex items-center justify-between border-b border-cocoa/12 px-6 py-5">
          <div>
            <h2 className="display text-[1.6rem]">Your box</h2>
            <p className="mt-1 text-[0.72rem] text-cocoa/55 tnum">
              {lines.reduce((s, l) => s + l.qty, 0)} item{lines.reduce((s, l) => s + l.qty, 0) === 1 ? '' : 's'}
            </p>
          </div>
          <button
            ref={closeRef}
            onClick={closeDrawer}
            className="grid h-10 w-10 place-items-center rounded-full border border-cocoa/20 transition-colors hover:bg-cocoa hover:text-cream"
            aria-label="Close cart"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </button>
        </div>

        {/* free shipping */}
        <div className="border-b border-cocoa/10 px-6 py-4">
          <p className="mb-2 text-[0.74rem] text-cocoa/70">
            {freeShippingGap > 0 ? (
              <>
                <span className="font-bold tnum">{formatINR(freeShippingGap)}</span> away from free shipping
              </>
            ) : (
              <>Free insulated shipping unlocked</>
            )}
          </p>
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-cocoa/12">
            <div
              className="h-full rounded-full bg-gold transition-all duration-700"
              style={{ width: `${progress}%`, transitionTimingFunction: 'var(--ease-out-expo)' }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-6">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <div className="relative mb-5 h-24 w-24 rounded-full bg-ganache/10">
                <ProductArt art="bar" accent="#C9A45C" className="p-3" />
              </div>
              <p className="display text-[1.5rem] leading-tight">An empty box is a quiet box.</p>
              <p className="mt-2 max-w-[24ch] text-[0.84rem] text-cocoa/60">
                Start with the 70% bar, or build a nine-piece box of your own.
              </p>
              <Link to="/shop" onClick={closeDrawer} className="btn mt-6" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>
                Shop the collection
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-cocoa/10">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-4 py-5">
                  <div
                    className="relative h-[84px] w-[76px] shrink-0 overflow-hidden rounded-[10px]"
                    style={{ background: '#2a1a11' }}
                  >
                    <ProductArt art={l.art} accent={l.accent} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[0.88rem] font-semibold leading-snug">{l.title}</p>
                        <p className="mt-0.5 text-[0.72rem] text-cocoa/55">{l.subtitle}</p>
                      </div>
                      <button
                        onClick={() => remove(l.key)}
                        className="text-[0.68rem] text-cocoa/45 underline decoration-cocoa/20 underline-offset-2 transition-colors hover:text-cocoa"
                      >
                        Remove
                      </button>
                    </div>
                    {l.note && <p className="mt-1 line-clamp-2 text-[0.7rem] italic text-cocoa/55">“{l.note}”</p>}
                    {l.custom && (
                      <p className="mt-1 text-[0.7rem] text-cocoa/55">
                        {l.custom.slotCount}-slot box · {l.custom.pieces.length} chosen
                      </p>
                    )}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-cocoa/20">
                        <button
                          onClick={() => setQty(l.key, l.qty - 1)}
                          className="grid h-8 w-8 place-items-center text-[0.95rem] transition-colors hover:text-gold"
                          aria-label={`Decrease quantity of ${l.title}`}
                        >
                          −
                        </button>
                        <span key={l.qty} className="tnum w-6 text-center text-[0.8rem] font-semibold">
                          {l.qty}
                        </span>
                        <button
                          onClick={() => setQty(l.key, l.qty + 1)}
                          className="grid h-8 w-8 place-items-center text-[0.95rem] transition-colors hover:text-gold"
                          aria-label={`Increase quantity of ${l.title}`}
                        >
                          +
                        </button>
                      </div>
                      <span className="tnum text-[0.88rem] font-semibold">{formatINR(l.price * l.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-cocoa/12 px-6 pb-6 pt-4">
            <div className="mb-3 flex justify-between text-[0.76rem] text-cocoa/65">
              <span>Subtotal</span>
              <span className="tnum">{formatINR(subtotal)}</span>
            </div>
            <div className="mb-4 flex justify-between text-[0.76rem] text-cocoa/65">
              <span>Shipping</span>
              <span className="tnum">{shipping === 0 ? 'Free' : formatINR(shipping)}</span>
            </div>
            <div className="mb-4 flex items-baseline justify-between border-t border-cocoa/12 pt-3">
              <span className="text-[0.8rem] font-semibold">Total</span>
              <span key={total + bump} className="display tnum text-[1.6rem]">
                {formatINR(total)}
              </span>
            </div>
            <Link to="/checkout" onClick={closeDrawer} className="btn w-full" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>
              Checkout
            </Link>
            <p className="mt-2.5 text-center text-[0.66rem] text-cocoa/45">
              Concept store: no payment is taken and no order is placed.
            </p>
          </div>
        )}
      </aside>
    </div>
  )
}

/* ---------------- toast ---------------- */
export function Toast() {
  const { toast: message, isOpen } = useCart()
  // the open cart already shows what was added, and on phones the toast would cover Checkout
  const toast = isOpen ? null : message
  return (
    <div
      className="fixed bottom-[84px] left-1/2 z-[100] w-[calc(100%-2rem)] max-w-[380px] -translate-x-1/2 sm:bottom-6 sm:w-auto sm:max-w-none"
      role="status"
      aria-live="polite"
      style={{ pointerEvents: 'none' }}
    >
      <div
        className="flex items-center justify-center gap-2.5 rounded-full bg-cream px-5 py-3 text-center text-[0.8rem] font-semibold text-cocoa shadow-2xl"
        style={{
          transform: toast ? 'translateY(0) scale(1)' : 'translateY(16px) scale(.96)',
          opacity: toast ? 1 : 0,
          transition: 'all .45s var(--ease-out-expo)',
        }}
      >
        <span className="grid h-5 w-5 place-items-center rounded-full bg-cocoa text-cream">
          <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden>
            <path d="M1 5.2 3.7 8 9 2" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        </span>
        {toast ?? ''}
      </div>
    </div>
  )
}
