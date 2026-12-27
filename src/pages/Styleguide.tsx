import { useState } from 'react'
import { Link } from 'react-router-dom'
import { HeatSafeBadge, Marquee, MaskLines, QuantityStepper, VegMark, Accordion } from '../components/UI'
import ProductArt from '../components/ProductArt'
import { PageMeta } from '../lib/seo'
import { useCart } from '../store/cart'
import { products } from '../data/products'

const swatches = [
  { name: 'Cocoa', hex: '#1E120C', use: 'Page ground, nav, footer', dark: true },
  { name: 'Ganache', hex: '#3A2418', use: 'Surfaces on dark', dark: true },
  { name: 'Cream', hex: '#F6EDE1', use: 'Light sections, text on dark' },
  { name: 'Milk', hex: '#E8D6C2', use: 'Secondary text on dark' },
  { name: 'Gold foil', hex: '#C9A45C', use: 'Hairlines, numbers, hover' },
  { name: 'Raspberry', hex: '#B8344F', use: 'Bonbon accent' },
  { name: 'Pistachio', hex: '#8DA35B', use: 'Praline accent' },
  { name: 'Orange zest', hex: '#E07A2F', use: 'Gifting accent' },
]

export default function Styleguide() {
  const [qty, setQty] = useState(2)
  const [chip, setChip] = useState('vegan')
  const { add } = useCart()

  return (
    <>
      <PageMeta title="Design system" description="Colour tokens, type scale, controls and motion reference for the Kaaru site." />

      <header className="bg-cocoa pad-x pb-12 pt-[calc(var(--header-h)+3rem)]">
        <div className="shell">
          <p className="eyebrow">Design system</p>
          <MaskLines as="h1" lines={[<>The <em className="em">house</em> rules</>]} className="display mt-3 text-[clamp(2.4rem,6vw,4.6rem)]" />
          <p className="lede mt-4">
            One reference for colour, type, controls and motion. Built so the look survives new pages, new products
            and new people.
          </p>
        </div>
      </header>

      <section className="bg-cream pad-x py-14 text-cocoa on-cream">
        <div className="shell">
          <h2 className="display text-[1.8rem]">Colour</h2>
          <p className="mt-1 text-[0.84rem] text-cocoa/60">Dark cocoa and cream alternate section by section. Gold appears in lines, numbers and hover only.</p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {swatches.map((s) => (
              <div key={s.name} className="overflow-hidden rounded-xl border border-cocoa/12">
                <div className="h-24" style={{ background: s.hex }} />
                <div className="p-3">
                  <p className="text-[0.8rem] font-semibold">{s.name}</p>
                  <p className="tnum text-[0.7rem] text-cocoa/55">{s.hex}</p>
                  <p className="mt-1 text-[0.66rem] leading-snug text-cocoa/45">{s.use}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-cocoa p-5 text-cream">
              <p className="text-[0.7rem] text-gold">On dark</p>
              <p className="mt-1 text-[0.86rem] text-cream">Cream on cocoa passes AA at 15:1.</p>
              <p className="mt-1 text-[0.84rem] text-milk">Milk on cocoa passes AA at 10.9:1.</p>
              <p className="mt-1 text-[0.84rem] text-milk/60">60% milk is used for meta only, not body copy.</p>
            </div>
            <div className="rounded-xl bg-cream p-5 text-cocoa ring-1 ring-cocoa/15">
              <p className="text-[0.7rem] text-cocoa/45">On cream</p>
              <p className="mt-1 text-[0.86rem]">Cocoa on cream passes AA at 15:1.</p>
              <p className="mt-1 text-[0.84rem] text-cocoa/70">70% cocoa for body copy — 7.2:1.</p>
              <p className="mt-1 text-[0.84rem] text-cocoa/45">45% cocoa for captions only.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ganache pad-x py-14">
        <div className="shell">
          <h2 className="display text-[1.8rem] text-cream">Type</h2>
          <p className="mt-1 text-[0.84rem] text-milk/60">Fraunces for display, with italic for emphasis. Manrope for body and UI. Tabular figures for money.</p>

          <div className="mt-6 space-y-5 border-t border-cream/12 pt-6">
            {[
              ['Hero / 176px', 'h-hero', 'Chocolate, made unhurried.'],
              ['Section / 80px', 'h-section', 'Signature collections'],
              ['Mid / 46px', 'h-mid', 'Ten percent off your first box'],
              ['Body / 16px', '', 'Single-origin cocoa from the Idukki hills, hand-finished in Kochi.'],
              ['Eyebrow / 11px', 'eyebrow', 'From bean to bar'],
            ].map(([label, cls, sample]) => (
              <div key={label} className="grid gap-1 md:grid-cols-[160px_1fr] md:items-baseline md:gap-6">
                <p className="tnum text-[0.66rem] uppercase tracking-[0.12em] text-gold/70">{label}</p>
                <p className={cls ? `${cls} text-cream` : 'text-[0.95rem] text-milk/75'} style={cls === 'h-hero' ? { fontSize: 'clamp(2.6rem,7vw,5rem)' } : undefined}>
                  {cls === 'h-section' ? <>Signature <em className="em">collections</em></> : sample}
                </p>
              </div>
            ))}
            <div className="grid gap-1 md:grid-cols-[160px_1fr] md:items-baseline md:gap-6">
              <p className="tnum text-[0.66rem] uppercase tracking-[0.12em] text-gold/70">Price / tabular</p>
              <p className="display tnum text-[2rem] text-cream">₹1,250 <span className="text-[0.9rem] text-milk/50">incl. GST</span></p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cream pad-x py-14 text-cocoa on-cream">
        <div className="shell grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="display text-[1.8rem]">Controls</h2>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button className="btn" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>Primary</button>
              <button className="btn btn-outline">Outline</button>
              <button className="btn-ghost text-[0.82rem] font-semibold">Ghost link</button>
            </div>
            <div className="mt-6">
              <p className="field-label">Filter chips</p>
              <div className="flex flex-wrap gap-2">
                {['vegan', 'sugar-free', 'gluten-free', 'gifting'].map((c) => (
                  <button key={c} className="chip" data-active={chip === c} onClick={() => setChip(c)}>
                    {c}
                  </button>
                ))}
                <button className="chip" data-active>
                  Active
                </button>
              </div>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="sg-input">Text input</label>
                <input id="sg-input" className="field" placeholder="you@email.com" />
              </div>
              <div>
                <label className="field-label" htmlFor="sg-select">Select</label>
                <select id="sg-select" className="field">
                  <option>Kerala</option>
                  <option>Karnataka</option>
                </select>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <QuantityStepper value={qty} onChange={setQty} />
              <VegMark />
              <HeatSafeBadge tone="light" />
            </div>
            <div className="mt-6 max-w-[560px]">
              <Accordion
                items={[
                  { q: 'Accordion item', a: 'Used for ingredients, allergens and shipping detail on product pages.' },
                  { q: 'Second item', a: 'One open at a time keeps the buy panel short.' },
                ]}
              />
            </div>
          </div>

          <div>
            <h2 className="display text-[1.8rem]">Cards &amp; frames</h2>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <div className="arch relative aspect-[4/5] overflow-hidden bg-ganache">
                  <ProductArt bleed art="bar" accent="#C9A45C" />
                </div>
                <p className="mt-2 text-[0.7rem] text-cocoa/50">Arch frame (top-rounded)</p>
              </div>
              <div>
                <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] bg-ganache">
                  <ProductArt bleed art="bonbons" accent="#B8344F" />
                </div>
                <p className="mt-2 text-[0.7rem] text-cocoa/50">Soft card, 16px radius</p>
              </div>
            </div>
            <button onClick={() => add(products[0], 1)} className="btn mt-5" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>
              Trigger add-to-cart motion
            </button>
            <p className="mt-2 text-[0.7rem] text-cocoa/50">Flies the product to the cart in the header, which ticks and bounces.</p>

            <h3 className="display mt-8 text-[1.4rem]">Numbers</h3>
            <div className="mt-3 flex gap-6">
              <p className="display text-[2.2rem] text-cocoa">40<span className="text-[1rem] text-gold"> bars</span></p>
              <p className="display text-[2.2rem] text-cocoa">0.41<span className="text-[1rem] text-gold">mm</span></p>
            </div>
            <p className="mt-1 text-[0.7rem] text-cocoa/50">Count up once on entry; static in reduced motion.</p>
          </div>
        </div>
      </section>

      <section className="bg-cocoa pad-x py-14">
        <div className="shell">
          <h2 className="display text-[1.8rem] text-cream">Motion rules</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              ['Entrances', 'Masked lines rise 108% with a blur-to-sharp over 1.05s. One orchestrated moment per section, never per element.'],
              ['Scroll', 'Lenis at 1.15s, easeOutExpo. Pinned sections scrub with scroll progress; nothing autoplays off-screen.'],
              ['Interaction', 'Clicks answer in under 200ms. Hover tilt and sheen are pointer-only. Reduced motion removes parallax, 3D, smooth scroll and the custom cursor.'],
            ].map(([t, d]) => (
              <div key={t} className="border-t border-gold/30 pt-4">
                <p className="text-[0.8rem] font-semibold text-cream">{t}</p>
                <p className="mt-1.5 text-[0.78rem] leading-relaxed text-milk/60">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Marquee items={['Fraunces', 'Manrope', 'Cocoa', 'Gold']} duration={48} />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/" className="btn">Back to the site</Link>
            <Link to="/shop" className="btn btn-outline">See it on a product grid</Link>
          </div>
        </div>
      </section>
    </>
  )
}
