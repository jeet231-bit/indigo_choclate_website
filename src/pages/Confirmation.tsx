import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatINR } from '../data/products'
import ProductArt from '../components/ProductArt'
import { PageMeta } from '../lib/seo'
import { useCart } from '../store/cart'
import { prefersReduced } from '../lib/motion'
import NotFound from './NotFound'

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

  // Only the demo order finished in this tab has a summary; any other id is a 404.
  if (!order || order.id !== id) return <NotFound />

  const items = order.lines.reduce((s, l) => s + l.qty, 0)

  return (
    <>
      <PageMeta title="Demo complete" description="The end of the Kaaru demo checkout. No payment was taken and no order was placed." />
      <div className="relative overflow-hidden bg-cocoa pad-x pb-24 pt-[calc(var(--header-h)+3.5rem)]">
        <Confetti />
        <div className="shell relative max-w-[860px]">
          <p className="text-[0.66rem] uppercase tracking-[0.2em] text-gold">Demo {order.id}</p>
          <h1 className="display mt-6 text-[clamp(2.6rem,7vw,5.4rem)] !leading-[1.04]">
            Thank you.
            <br />
            That&rsquo;s the <em className="em">demo.</em>
          </h1>
          <p className="lede mt-5">
            Kaaru is a concept store, so no order was placed, no payment was taken and no email was sent. Here is what
            your box would have looked like.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-[1.1fr_0.9fr] md:items-start">
            <div className="rounded-2xl border border-cream/14 p-5">
              <div className="flex items-baseline justify-between">
                <h2 className="text-[0.68rem] uppercase tracking-[0.16em] text-gold">Your box</h2>
                <p className="tnum text-[0.7rem] text-milk/60">{items} item{items === 1 ? '' : 's'}</p>
              </div>
              <ul className="mt-4 divide-y divide-cream/10">
                {order.lines.map((l) => (
                  <li key={l.key} className="flex items-center gap-3 py-3">
                    <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-[7px] bg-ganache">
                      <ProductArt art={l.art} accent={l.accent} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[0.82rem] font-semibold text-cream">{l.title}</p>
                      <p className="text-[0.68rem] text-milk/60">{l.qty} × {formatINR(l.price)}</p>
                    </div>
                    <span className="tnum text-[0.78rem] text-milk/80">{formatINR(l.price * l.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 space-y-1.5 border-t border-cream/12 pt-3 text-[0.76rem] text-milk/60">
                <div className="flex justify-between"><span>Subtotal</span><span className="tnum">{formatINR(order.subtotal)}</span></div>
                <div className="flex justify-between"><span>Shipping</span><span className="tnum">{order.shipping === 0 ? 'Free' : formatINR(order.shipping)}</span></div>
                <div className="flex justify-between"><span>GST included</span><span className="tnum">{formatINR(order.gst)}</span></div>
              </div>
              <div className="mt-3 flex items-baseline justify-between border-t border-cream/12 pt-3">
                <span className="text-[0.82rem] font-semibold text-cream">Total, not charged</span>
                <span className="display tnum text-[1.7rem] text-cream">{formatINR(order.total)}</span>
              </div>
            </div>

            <dl className="rounded-2xl border border-cream/14 p-5 text-[0.86rem]">
              <dt className="text-[0.66rem] uppercase tracking-[0.16em] text-gold">Delivery you chose</dt>
              <dd className="mt-1.5 text-cream">{order.delivery}</dd>
              <dt className="mt-5 text-[0.66rem] uppercase tracking-[0.16em] text-gold">Gift note</dt>
              <dd className="mt-1.5 text-cream">{order.giftNote}</dd>
            </dl>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop" className="btn">Back to the shop</Link>
            <Link to="/legal" className="btn btn-outline">About this concept</Link>
          </div>
        </div>
      </div>
    </>
  )
}
