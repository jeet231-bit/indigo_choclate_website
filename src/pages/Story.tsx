import { Link } from 'react-router-dom'
import { Marquee, MaskLines, Reveal } from '../components/UI'
import ProductArt from '../components/ProductArt'
import { site } from '../data/site'
import { PageMeta } from '../lib/seo'

export default function Story() {
  return (
    <>
      <PageMeta
        title="Our story"
        description="How a small Kochi workshop started buying cocoa directly from growers in Idukki, and why we still make chocolate slowly."
      />

      <header className="bg-cocoa pad-x pb-14 pt-[calc(var(--header-h)+4rem)]">
        <div className="shell grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="eyebrow">Our story</p>
            <MaskLines
              as="h1"
              lines={[<>A stubborn idea,</>, <>a small <em className="em">kitchen.</em></>]}
              className="display mt-4 text-[clamp(2.6rem,7vw,6rem)]"
            />
            <p className="lede mt-6 !text-[0.98rem]">
              {site.name} began in a small Kochi kitchen with a granite melanger and a conviction that Indian
              chocolate deserved to be more than a commodity. We still buy cocoa directly from growers in the hills
              of Idukki, and we still make every bar slowly.
            </p>
          </div>
          <div className="relative hidden aspect-[3/4] max-h-[380px] lg:block">
            <div className="arch-deep h-full w-full overflow-hidden bg-ganache">
              <ProductArt bleed art="bar" accent="#C9A45C" />
            </div>
          </div>
        </div>
      </header>

      <Marquee items={['Idukki cocoa', 'Stone ground', 'Hand wrapped', 'Made in Kochi']} className="border-y border-cream/12 py-4 opacity-60" duration={72} />

      <section className="bg-cream pad-x py-20 text-cocoa on-cream md:py-28">
        <div className="shell grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
          <div>
            <div className="arch relative aspect-[3/4] overflow-hidden bg-ganache">
              <div className="absolute inset-0 grid place-items-center text-center">
                <div className="px-6">
                  <div
                    className="mx-auto h-24 w-24 rounded-full border border-gold/50"
                    style={{ background: 'radial-gradient(circle at 35% 30%, #6b4a31, #2b1a10)' }}
                  />
                  <p className="mt-4 text-[0.62rem] uppercase tracking-[0.2em] text-cream/70">The tempering room</p>
                </div>
              </div>
            </div>
            <p className="mt-4 text-[0.7rem] uppercase tracking-[0.16em] text-cocoa/45">Kochi, Kerala</p>
          </div>
          <div>
            <MaskLines
              lines={[
                <>“We wanted to know</>,
                <>what Indian cocoa</>,
                <>
                  <em className="em">should taste like.”</em>
                </>,
              ]}
              className="display text-[clamp(1.9rem,3.8vw,3.2rem)] leading-[1.03]"
            />
            <div className="mt-8 space-y-5 text-[0.92rem] leading-relaxed text-cocoa/72">
              <p>
                The workshop started small: one melanger, one tempering table, and a habit of asking growers what
                they thought their beans were capable of.
              </p>
              <p>
                The relationship with the first farm group began that way, over a long conversation about
                fermentation. It has not really changed since.
              </p>
              <p>
                The team is still small on purpose. Cocoa still comes from the same hills, and every bar is finished
                by hand — which is slower, and the only way we know to keep the fruit in the chocolate.
              </p>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-6 border-t border-cocoa/14 pt-6 sm:grid-cols-3">
              {[
                { value: 5, label: 'stages from bean to bar' },
                { value: 2, label: 'ingredients in the 70% bar' },
                { value: 40, label: 'bars per hand-finished batch' },
              ].map((f) => (
                <div key={f.label}>
                  <p className="display text-[clamp(1.8rem,3vw,2.5rem)] leading-none text-cocoa tnum">{f.value}</p>
                  <p className="mt-1 text-[0.68rem] leading-snug text-cocoa/55">{f.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ganache pad-x py-20 md:py-24">
        <div className="shell">
          <p className="eyebrow mb-3">The origin</p>
          <MaskLines lines={[<>Idukki, and the people</>, <>who <em className="em">grow it.</em></>]} className="display text-[clamp(2rem,4.4vw,3.6rem)]" />
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              ['The farms', 'Smallholdings in the hills of Idukki, where cocoa grows in the shade of taller trees.'],
              ['The varieties', 'Mostly Trinitario and Forastero crosses, fermented in wooden boxes before they travel.'],
              ['The harvest', 'We buy directly from growers, so the price goes to the people who did the work.'],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08}>
                <div className="border-t border-gold/30 pt-4">
                  <h2 className="display text-[1.5rem] leading-tight text-cream">{t}</h2>
                  <p className="mt-2 text-[0.85rem] leading-relaxed text-milk/62">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-10 max-w-[58ch] text-[0.8rem] leading-relaxed text-milk/45">
            Our cocoa is bought directly, in person, and paid above the market rate. If you want to know more about a
            specific harvest, write to the studio.
          </p>
        </div>
      </section>

      <section className="bg-cream pad-x py-20 text-cocoa on-cream">
        <div className="shell grid gap-10 md:grid-cols-[1fr_1fr] md:gap-16">
          <div>
            <p className="eyebrow !text-cocoa/50">What we hold to</p>
            <h2 className="display mt-3 text-[clamp(2rem,3.8vw,3rem)] leading-[0.98]">
              Four things we will
              <br />
              not <em className="em">trade away.</em>
            </h2>
          </div>
          <ol className="space-y-6">
            {[
              ['Two, maybe three ingredients', 'No vegetable fat, no lecithin unless a recipe needs it, no vanilla to hide behind.'],
              ['A real conche', 'Nib and sugar turn under granite until the texture is silk. It costs more, and it takes the time it takes.'],
              ['Cocoa we can name', 'Every bar can be traced to a harvest and a farm group.'],
              ['Honest labels', 'Cocoa percentage by weight, allergens declared, no invented awards.'],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-5 border-t border-cocoa/14 pt-5">
                <span className="tnum text-[0.7rem] text-cocoa/35">0{i + 1}</span>
                <div>
                  <h3 className="text-[0.98rem] font-semibold">{t}</h3>
                  <p className="mt-1 text-[0.85rem] leading-relaxed text-cocoa/65">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-cocoa pad-x py-16">
        <div className="shell flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <p className="display max-w-[24ch] text-[clamp(1.7rem,3vw,2.4rem)] leading-tight">
            Come by the workshop, if you are in <em className="em">Kochi.</em>
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/contact" className="btn">Plan a visit</Link>
            <Link to="/shop" className="btn btn-outline">Shop chocolate</Link>
          </div>
        </div>
      </section>
    </>
  )
}
