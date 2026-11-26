import { useEffect, useMemo, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatINR } from '../data/products'
import { whatsappHref } from '../data/site'
import { business } from '../content/business'
import ProductArt from '../components/ProductArt'
import { PageMeta } from '../lib/seo'
import { useCart } from '../store/cart'
import { prefersReduced } from '../lib/motion'

function Confetti() {
  const ref = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (prefersReduced()) return
    const host = ref.current
    if (!host) return
    const colors = ['#C9A45C', '#F6EDE1', '#E07A2F', '#8DA35B']
    const pieces: HTMLSpanElement[] = []
    for (let i = 0; i < 34; i++) {
      const s = document.createElement('span')
      const size = 3 + Math.random() * 5
      Object.assign(s.style, {
        position: 'absolute',
        left: `${50 + (Math.random() - 0.5) * 40}%`,
        top: '0px',
        width: `${size}px`,
        height: `${size * 1.6}px`,
        background: colors[i % colors.length],
        opacity: '0.9',
        borderRadius: '1px',
        transform: `rotate(${Math.random() * 180}deg)`,
      })
      host.appendChild(s)
      pieces.push(s)
      const dx = (Math.random() - 0.5) * 460
      const dy = 260 + Math.random() * 320
      const rot = Math.random() * 720 - 360
      s.animate(
        [
          { transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 1 },
          { transform: `translate3d(${dx}px, ${dy}px, 0) rotate(${rot}deg)`, opacity: 0 },
        ],
        { duration: 1600 + Math.random() * 1400, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' },
      )
    }
    const t = setTimeout(() => pieces.forEach((p) => p.remove()), 3200)
    return () => clearTimeout(t)
  }, [])
  return <div ref={ref} className="pointer-events-none absolute inset-x-0 top-0 h-[70vh] overflow-hidden" aria-hidden />
}

export default function Confirmation() {
  const { id = '' } = useParams()
  const { order } = useCart()

  const live = order && order.id === id ? order : null
  const eta = useMemo(() => {
    const d = new Date()
    d.setDate(d.getDate() + (live?.slot.includes('Express') ? 2 : 4))
    return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
  }, [live])

  return (
    <>
      <PageMeta title="Order confirmed" description={`Order ${id} is confirmed.`} />
      <div className="relative overflow-hidden bg-cocoa pad-x pb-24 pt-[calc(var(--header-h)+3.5rem)]">
        <Confetti />
        <div className="shell relative max-w-[860px]">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full border border-gold/60 text-gold">
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden>
                <path d="M2 10.5 7.5 16 18 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
            <div>
              <p className="text-[0.66rem] uppercase tracking-[0.2em] text-gold">Order {id}</p>
              <p className="text-[0.74rem] text-milk/55">Confirmation sent by email</p>
            </div>
          </div>

          <h1 className="display mt-6 text-[clamp(2.6rem,7vw,5.4rem)] leading-[0.9]">
            Thank you.
            <br />
            It&rsquo;s in the <em className="em">kitchen.</em>
          </h1>
          <p className="lede mt-5">
            We pack Monday to Thursday, so your chocolate does not sit in a depot over a weekend. You will get a
            tracking link the morning it ships.
          </p>

          {live ? (
            <div className="mt-10 grid gap-6 md:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-2xl border border-cream/14 p-5">
                <div className="flex items-baseline justify-between">
                  <p className="text-[0.68rem] uppercase tracking-[0.16em] text-gold">Your box</p>
                  <p className="tnum text-[0.7rem] text-milk/45">{live.lines.length} items</p>
                </div>
                <ul className="mt-4 divide-y divide-cream/10">
                  {live.lines.map((l) => (
                    <li key={l.key} className="flex items-center gap-3 py-3">
                      <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-[7px] bg-ganache">
                        <ProductArt art={l.art} accent={l.accent} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[0.82rem] font-semibold text-cream">{l.title}</p>
                        <p className="text-[0.68rem] text-milk/50">{l.qty} × {formatINR(l.price)}</p>
                      </div>
                      <span className="tnum text-[0.78rem] text-milk/80">{formatINR(l.price * l.qty)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 space-y-1.5 border-t border-cream/12 pt-3 text-[0.76rem] text-milk/60">
                  <div className="flex justify-between"><span>Subtotal</span><span className="tnum">{formatINR(live.subtotal)}</span></div>
                  <div className="flex justify-between"><span>Shipping</span><span className="tnum">{live.shipping === 0 ? 'Free' : formatINR(live.shipping)}</span></div>
                  <div className="flex justify-between"><span>GST included</span><span className="tnum">{formatINR(live.gst)}</span></div>
                </div>
                <div className="mt-3 flex items-baseline justify-between border-t border-cream/12 pt-3">
                  <span className="text-[0.82rem] font-semibold text-cream">Total</span>
                  <span className="display tnum text-[1.7rem] text-cream">{formatINR(live.total)}</span>
                </div>
                <p className="mt-2 text-[0.66rem] text-milk/40">Paid via {live.payment} · Kaaru Chocolate Works</p>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-cream/14 p-5">
                  <p className="text-[0.66rem] uppercase tracking-[0.16em] text-gold">Shipped to</p>
                  <p className="mt-2 text-[0.86rem] font-semibold text-cream">{live.name}</p>
                  <address className="mt-1 text-[0.8rem] not-italic leading-relaxed text-milk/60">
                    {live.address}
                    <br />
                    {live.city}, {live.state} {live.pincode}
                    <br />
                    {live.phone}
                  </address>
                  <p className="mt-3 border-t border-cream/10 pt-3 text-[0.78rem] text-milk/60">
                    <span className="text-milk/40">Arriving</span>
                    <br />
                    <span className="text-cream">{eta}</span> · {live.slot}
                  </p>
                </div>
                <div className="rounded-2xl border border-gold/30 bg-gold/[0.06] p-5">
                  <p className="text-[0.8rem] font-semibold text-gold">When it arrives</p>
                  <p className="mt-1.5 text-[0.78rem] leading-relaxed text-milk/65">
                    Open the box somewhere cool. If the chocolate feels soft, leave it at room temperature for
                    twenty minutes — do not refrigerate.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-cream/14 p-6">
              <p className="text-[0.88rem] text-milk/65">
                This browser does not have the full order details. If you have just placed a demo order, the
                confirmation only lives in that tab’s session.
              </p>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop" className="btn">Shop again</Link>
            <Link to="/contact" className="btn btn-outline">Ask about this order</Link>
            {whatsappHref ? (
              <a href={whatsappHref} target="_blank" rel="noreferrer" className="btn btn-outline">
                WhatsApp us
              </a>
            ) : null}
          </div>
          <div className="mt-10 flex flex-wrap gap-3 border-t border-cream/12 pt-5 text-[0.68rem] text-milk/40">
            {business.fssaiLicence ? (
              <>
                <span>FSSAI {business.fssaiLicence}</span>
                <span>·</span>
              </>
            ) : null}
            <span>GST 18% included</span>
            <span>·</span>
            <span>Demo order — no payment was taken</span>
          </div>
        </div>
      </div>
    </>
  )
}
