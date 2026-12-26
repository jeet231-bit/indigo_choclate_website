import { Link } from 'react-router-dom'
import { BoxBuilder } from '../components/BoxBuilder'
import { HeatSafeBadge, MaskLines, ProductCard, Reveal, SectionHead } from '../components/UI'
import ProductArt from '../components/ProductArt'
import { products, formatINR, boxSizes } from '../data/products'
import { site } from '../data/site'
import { PageMeta } from '../lib/seo'
import { Reveal as R } from '../components/UI'

const readyBoxes = products.filter((p) => p.isGiftBox)

export default function Gifting() {
  return (
    <>
      <PageMeta
        title="Gift boxes & hampers"
        description="Curated chocolate boxes and a build-your-own box with four, nine or sixteen pieces. Handwritten notes, silk ribbon, insulated shipping across India."
      />

      <header className="relative overflow-hidden bg-cocoa pad-x pb-16 pt-[calc(var(--header-h)+3.5rem)]">
        <div className="pointer-events-none absolute -right-20 top-10 h-[380px] w-[380px] opacity-30">
          <ProductArt art="hamper" accent="#7A5468" />
        </div>
        <div className="shell relative">
          <p className="eyebrow">Gifting</p>
          <MaskLines
            as="h1"
            lines={[<>Give something</>, <>they will <em className="em">remember.</em></>]}
            className="display mt-4 text-[clamp(2.8rem,7vw,6rem)]"
          />
          <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <p className="lede max-w-[40ch] !text-[0.95rem]">
              Every box is assembled the morning it ships, tied with silk ribbon and sent with a card we write by
              hand. Nothing is pre-packed and waiting in a warehouse.
            </p>
            <div className="flex flex-wrap gap-2">
              <HeatSafeBadge />
              <span className="rounded-full border border-cream/20 px-3 py-1.5 text-[0.66rem] text-milk/60">
                Free over {formatINR(site.freeShippingThreshold)}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* builder */}
      <section className="bg-cocoa pad-x pb-20 pt-4">
        <div className="shell rounded-[26px] border border-gold/20 bg-ganache/40 p-5 sm:p-8">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-2">Build your own</p>
              <h2 className="display text-[clamp(1.9rem,3.6vw,2.8rem)] leading-none">The box, your way</h2>
            </div>
            <div className="flex flex-wrap gap-4 text-[0.72rem] text-milk/55">
              {boxSizes.map((b) => (
                <span key={b.slots} className="tnum">
                  {b.slots} pieces · {formatINR(b.price)}
                </span>
              ))}
            </div>
          </div>
          <BoxBuilder />
        </div>
      </section>

      {/* curated */}
      <section className="bg-cream pad-x py-20 text-cocoa on-cream md:py-24">
        <div className="shell">
          <SectionHead
            kicker="Ready-made, still considered"
            title={<>Curated boxes <em className="em">&amp; hampers</em></>}
            aside="Choose one of our compositions if you would rather not decide. Each is built from what is tasting best this week."
          />
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-6">
            {readyBoxes.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.06}>
                <ProductCard product={p} index={i} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* gifting moments */}
      <section className="bg-ganache pad-x py-20 md:py-24">
        <div className="shell">
          <p className="eyebrow mb-3">For the occasions that matter</p>
          <MaskLines
            lines={[<>What we pack,<br key="b" /> and <em className="em">for whom.</em></>]}
            className="display text-[clamp(2rem,4.4vw,3.6rem)]"
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Thank you', 'A four-piece box for the neighbour, the teacher, the person who stayed late.'],
              ['Festive', 'Sixteen pieces, ribboned, with a card. Diwali, Christmas, Onam, Eid.'],
              ['Weddings', 'Guest favours from 100 boxes, with a printed sleeve and your names.'],
              ['Just because', 'One bar, wrapped. The small, unprompted gesture.'],
            ].map(([t, d], i) => (
              <div key={t} className="rounded-[18px] border border-cream/12 p-5">
                <span className="tnum text-[0.66rem] text-gold">0{i + 1}</span>
                <h3 className="display mt-2 text-[1.4rem] leading-tight text-cream">{t}</h3>
                <p className="mt-2 text-[0.8rem] leading-relaxed text-milk/60">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-col items-start gap-4 border-t border-cream/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[0.82rem] text-milk/60">Need fifty identical boxes, or more? That is corporate gifting.</p>
            <div className="flex gap-3">
              <Link to="/corporate" className="btn">Corporate gifting</Link>
              <Link to="/contact" className="btn btn-outline">Ask a question</Link>
            </div>
          </div>
        </div>
      </section>

      {/* packaging notes */}
      <section className="bg-cream pad-x py-16 text-cocoa on-cream">
        <div className="shell grid gap-8 sm:grid-cols-3">
          {[
            ['The card', 'Letterpress, 300 gsm, written by hand. Include your message at checkout.'],
            ['The ribbon', 'Mulberry silk in cocoa or gold. Reusable, and it does not crush in transit.'],
            ['The box', 'Rigid board, magnet close, paper-wrapped. Built to be kept, not binned.'],
          ].map(([t, d]) => (
            <R key={t}>
              <p className="text-[0.66rem] uppercase tracking-[0.18em] text-cocoa/45">{t}</p>
              <p className="mt-2 max-w-[32ch] text-[0.86rem] leading-relaxed text-cocoa/70">{d}</p>
            </R>
          ))}
        </div>
      </section>
    </>
  )
}

