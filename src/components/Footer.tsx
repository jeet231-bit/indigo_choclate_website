import { FormEvent, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { copyrightLine, hasEmail, mailtoHref, site, whatsappHref } from '../data/site'
import { business } from '../content/business'
import { track } from '../lib/motion'

const linkGroups = [
  {
    title: 'Shop',
    links: [
      { to: '/shop', label: 'All chocolate' },
      { to: '/gifting', label: 'Gift boxes' },
      { to: '/corporate', label: 'Corporate gifting' },
      { to: '/wholesale', label: 'Wholesale' },
    ],
  },
  {
    title: 'House',
    links: [
      { to: '/story', label: 'Our story' },
      { to: '/contact', label: 'Contact' },
      { to: '/shop?diet=sugar-free', label: 'Sugar-free' },
    ],
  },
  {
    title: 'Care',
    links: [
      { to: '/legal/shipping', label: 'Shipping' },
      { to: '/legal/returns', label: 'Returns & refunds' },
      { to: '/legal/privacy', label: 'Privacy' },
      { to: '/legal/terms', label: 'Terms' },
    ],
  },
]

export function Newsletter({ compact = false }: { compact?: boolean }) {
  const [sent, setSent] = useState(false)
  const [email, setEmail] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSent(true)
    track('newsletter_signup', { email })
  }
  return (
    <div className={compact ? '' : 'max-w-[520px]'}>
      {!compact && (
        <>
          <p className="eyebrow mb-4">The quiet batch letter</p>
          <h3 className="display h-mid mb-3">
            {business.firstOrderOffer ? (
              <>
                {business.firstOrderOffer}
                <br /> on your first box.
              </>
            ) : (
              <>
                A letter from
                <br /> the studio.
              </>
            )}
          </h3>
          <p className="mb-6 text-[0.88rem] leading-relaxed text-milk/70">
            A short letter when a new harvest lands or a flavour returns. Never more than twice a month.
          </p>
        </>
      )}
      {sent ? (
        <p className="rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-[0.84rem] text-gold">
          You&rsquo;re on the list. We&rsquo;ll write to {email || 'your inbox'} when something new is ready.
        </p>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="field flex-1"
          />
          <button type="submit" className="btn shrink-0">
            Join the list
          </button>
        </form>
      )}
    </div>
  )
}

export function Footer() {
  return (
    <footer className="relative bg-cocoa-deep pad-x pb-10 pt-20 text-cream">
      <div className="shell">
        <div className="grid gap-14 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <Link to="/" className="inline-flex items-baseline gap-2">
              <span className="display text-[2rem]">{site.name}</span>
              <span className="text-[0.52rem] uppercase tracking-[0.28em] text-gold">Chocolate Works</span>
            </Link>
            <p className="mt-5 max-w-[34ch] text-[0.86rem] leading-relaxed text-milk/66">{site.shortPitch}</p>
            <div className="mt-6">
              <Newsletter compact />
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {['Vegan options', 'Sugar-free', 'Insulated shipping', 'Made in India'].map((t) => (
                <span key={t} className="rounded-full border border-cream/16 px-3 py-1.5 text-[0.66rem] text-milk/72">
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            {linkGroups.map((g) => (
              <div key={g.title}>
                <p className="mb-4 text-[0.66rem] uppercase tracking-[0.2em] text-gold">{g.title}</p>
                <ul className="space-y-2.5">
                  {g.links.map((l) => (
                    <li key={l.to + l.label}>
                      <Link to={l.to} className="text-[0.82rem] text-milk/72 transition-colors hover:text-cream">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 grid gap-8 border-t border-cream/12 pt-8 md:grid-cols-3">
          <div>
            <p className="mb-2 text-[0.66rem] uppercase tracking-[0.2em] text-gold">Studio</p>
            <address className="text-[0.8rem] not-italic leading-relaxed text-milk/70">
              {business.studioAddress ?? 'Kochi, Kerala'}
            </address>
          </div>
          <div>
            <p className="mb-2 text-[0.66rem] uppercase tracking-[0.2em] text-gold">Talk to us</p>
            <p className="text-[0.8rem] leading-relaxed text-milk/70">
              {hasEmail ? (
                <a href={mailtoHref!} className="link-u">{site.email}</a>
              ) : (
                <Link to="/contact" className="link-u">Write to the studio</Link>
              )}
              {whatsappHref ? (
                <>
                  <br />
                  <a href={whatsappHref} className="link-u" target="_blank" rel="noreferrer">
                    WhatsApp {site.whatsappDisplay}
                  </a>
                </>
              ) : null}
              {business.openingHours ? (
                <>
                  <br />
                  {business.openingHours}
                </>
              ) : null}
            </p>
          </div>
          <div>
            <p className="mb-2 text-[0.66rem] uppercase tracking-[0.2em] text-gold">
              {business.gstin || business.fssaiLicence ? 'Licences' : 'Find us'}
            </p>
            <p className="text-[0.8rem] leading-relaxed text-milk/70">
              {business.fssaiLicence ? (
                <>
                  FSSAI <span className="tnum">{business.fssaiLicence}</span>
                  {business.gstin ? (
                    <>
                      <br />
                      GSTIN <span className="tnum">{business.gstin}</span>
                    </>
                  ) : null}
                </>
              ) : business.gstin ? (
                <>
                  GSTIN <span className="tnum">{business.gstin}</span>
                </>
              ) : (
                <span>Kochi, Kerala · visits by appointment</span>
              )}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-cream/10 pt-6 text-[0.7rem] text-milk/45 sm:flex-row sm:items-center sm:justify-between">
          <p>{copyrightLine}</p>
          <div className="flex flex-wrap gap-4">
            <Link to="/legal/privacy" className="hover:text-cream">Privacy</Link>
            <Link to="/legal/terms" className="hover:text-cream">Terms</Link>
            <Link to="/legal/cancellation" className="hover:text-cream">Cancellation</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

/* ---------------- preloader (first visit per session only) ---------------- */
const SPLASH_KEY = 'kaaru:splash-shown'

/**
 * Module-level guard. React can mount this component more than once (StrictMode,
 * Suspense remounts), so a sessionStorage read inside the component would be
 * true by the second mount and the splash would flash and vanish.
 */
let splashConsumed = false
function claimSplash() {
  if (splashConsumed) return false
  splashConsumed = true
  try {
    if (sessionStorage.getItem(SPLASH_KEY) === '1') return false
    sessionStorage.setItem(SPLASH_KEY, '1')
  } catch {
    /* private mode — show once per page view instead */
  }
  return true
}

export function Preloader() {
  const [show, setShow] = useState(() => claimSplash())
  const [pct, setPct] = useState(0)

  useEffect(() => {
    if (!show) return
    let frame = 0
    const start = performance.now()
    const dur = 380
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur)
      setPct(Math.round(p * 100))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    // Hard cap: the splash is out of the way well inside one second.
    const cap = setTimeout(() => setShow(false), 620)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(cap)
    }
  }, [show])

  if (!show) return null

  return (
    <div
      data-splash=""
      className="fixed inset-0 z-[150] grid place-items-center bg-cocoa"
      style={{ animation: 'liftAway .26s var(--ease-out-expo) .42s forwards' }}
      aria-hidden
    >
      <div className="text-center">
        <p className="display text-[2.4rem] tracking-tight text-cream">{site.name}</p>
        <p className="mt-1 text-[0.55rem] uppercase tracking-[0.3em] text-gold">Chocolate Works · Kochi</p>
        <div className="mx-auto mt-7 h-px w-[190px] overflow-hidden bg-cream/15">
          <div className="h-full bg-gold" style={{ width: `${pct}%`, transition: 'width .1s linear' }} />
        </div>
      </div>
    </div>
  )
}

/* ---------------- page transition — instant fade, no travelling sheet ---------------- */
export function PageWipe({ trigger }: { trigger: string }) {
  const [active, setActive] = useState(false)
  const previous = useRef(trigger)
  useEffect(() => {
    if (previous.current === trigger) return
    previous.current = trigger
    setActive(true)
    // A barely-there flash only. The page itself changes instantly.
    const t = setTimeout(() => setActive(false), 90)
    return () => clearTimeout(t)
  }, [trigger])

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[70] bg-cocoa"
      aria-hidden
      style={{
        opacity: active ? 0.16 : 0,
        transition: active ? 'opacity .06s linear' : 'opacity .18s ease-out',
      }}
    />
  )
}
