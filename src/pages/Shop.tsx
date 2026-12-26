import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { products, formatINR, dietFacts, type Product } from '../data/products'
import { collections } from '../data/site'
import { ProductCard, MaskLines, Reveal } from '../components/UI'
import { PageMeta } from '../lib/seo'
import { prefersReduced } from '../lib/motion'

const dietOptions = [
  { id: 'vegan', label: 'Vegan' },
  { id: 'sugar-free', label: 'Sugar-free' },
  { id: 'nut-free', label: 'Nut-free' },
  { id: 'gluten-free', label: 'Gluten-free' },
] as const

/** Only offer a diet filter when at least one product qualifies. */
const matchesDiet = (p: Product, id: string) => {
  const f = dietFacts(p)
  return id === 'vegan' ? f.vegan : id === 'sugar-free' ? f.sugarFree : id === 'nut-free' ? f.nutFree : f.glutenFree
}
const availableDiets = dietOptions.filter((d) => products.some((p) => matchesDiet(p, d.id)))

const occasions = [
  { id: 'everyday', label: 'Everyday' },
  { id: 'gifting', label: 'Gifting' },
  { id: 'festive', label: 'Festive' },
  { id: 'corporate', label: 'Corporate' },
] as const

/** Cocoa percentages actually on the table, lowest first. */
const cocoaOptions = Array.from(new Set(products.map((p) => p.cocoa).filter((c): c is number => c != null))).sort(
  (a, b) => a - b,
)

const priceBands = [
  { id: 'u600', label: 'Under ₹600', test: (p: Product) => p.price < 600 },
  { id: '600-1500', label: '₹600–1,500', test: (p: Product) => p.price >= 600 && p.price <= 1500 },
  { id: 'o1500', label: 'Above ₹1,500', test: (p: Product) => p.price > 1500 },
] as const

export default function Shop() {
  const [params, setParams] = useSearchParams()
  // collection, diet and cocoa live in the URL, so links, refresh and Back all agree
  const collection = params.get('collection') ?? ''
  const dietParam = params.get('diet') ?? ''
  const diets = useMemo(
    () => availableDiets.map((d) => d.id as string).filter((id) => dietParam.split(',').includes(id)),
    [dietParam],
  )
  const [occasion, setOccasion] = useState<string[]>([])
  const [band, setBand] = useState<string | null>(null)
  const [sort, setSort] = useState<'featured' | 'low' | 'high'>('featured')
  const [showFilters, setShowFilters] = useState(false)
  const cocoaParam = Number(params.get('cocoa'))
  const cocoa = Number.isFinite(cocoaParam) && cocoaParam > 0 ? cocoaParam : null

  const pickCollection = (name: string) => {
    setParams((p) => {
      name ? p.set('collection', name) : p.delete('collection')
      return p
    })
  }
  const pickCocoa = (pct: number | null) =>
    setParams((p) => {
      pct == null ? p.delete('cocoa') : p.set('cocoa', String(pct))
      return p
    })

  const toggled = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])
  const toggleDiet = (id: string) =>
    setParams((p) => {
      const next = toggled(diets, id)
      next.length ? p.set('diet', next.join(',')) : p.delete('diet')
      return p
    })

  const filtered = useMemo(() => {
    let list = products.slice()
    if (collection) list = list.filter((p) => p.collection === collection)
    if (cocoa != null) list = list.filter((p) => p.cocoa === cocoa)
    if (diets.length) list = list.filter((p) => diets.every((d) => matchesDiet(p, d)))
    if (occasion.length) list = list.filter((p) => occasion.some((o) => p.occasion.includes(o as never)))
    if (band) {
      const b = priceBands.find((x) => x.id === band)
      if (b) list = list.filter(b.test)
    }
    if (sort === 'low') list.sort((a, b) => a.price - b.price)
    if (sort === 'high') list.sort((a, b) => b.price - a.price)
    return list
  }, [collection, cocoa, diets, occasion, band, sort])

  const activeCount = (collection ? 1 : 0) + (cocoa != null ? 1 : 0) + diets.length + occasion.length + (band ? 1 : 0)

  const reset = () => {
    setOccasion([])
    setBand(null)
    setParams({})
  }

  return (
    <>
      <PageMeta
        title="Shop all chocolate"
        description="Single-origin bars, sea salt caramels, pistachio pralines, gift boxes and corporate hampers. Filter by cocoa, diet, occasion or price."
      />

      <header className="bg-cream pad-x pb-10 pt-[calc(var(--header-h)+3.5rem)] text-cocoa on-cream md:pb-14">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow !text-cocoa/55">The table</p>
              <MaskLines as="h1" lines={[<>All <em className="em">chocolate</em></>]} className="display mt-3 text-[clamp(2.8rem,7vw,6rem)]" />
            </div>
            <p className="max-w-[34ch] text-[0.86rem] leading-relaxed text-cocoa/65">
              Everything is made in Kochi and packed within 48 hours of your order. Prices include GST.
            </p>
          </div>
        </div>
      </header>

      {/* one row of filter chips, sticky under the header; wraps instead of scrolling sideways */}
      <div className="sticky top-[var(--header-h)] z-30 border-y border-cocoa/12 bg-cream/95 pad-x text-cocoa backdrop-blur-xl on-cream">
        <div className="shop-frame">
          <div className="flex flex-wrap items-center gap-2 py-3">
            <button
              className="chip !min-h-[36px] !px-3.5 !text-[0.72rem]"
              data-active={showFilters}
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
              aria-controls="shop-filters"
            >
              Filters{activeCount > 0 ? ` · ${activeCount}` : ''}
            </button>
            <span className="hidden h-5 w-px bg-cocoa/15 sm:block" aria-hidden />
            <div className="hidden flex-wrap items-center gap-2 sm:flex">
              <button
                className="chip !min-h-[36px] !px-3.5 !text-[0.72rem]"
                data-active={collection === ''}
                onClick={() => pickCollection('')}
              >
                All
              </button>
              {collections.map((c) => (
                <button
                  key={c.slug}
                  className="chip !min-h-[36px] !px-3.5 !text-[0.72rem]"
                  data-active={collection === c.name}
                  aria-pressed={collection === c.name}
                  onClick={() => pickCollection(collection === c.name ? '' : c.name)}
                >
                  {c.name}
                </button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <label htmlFor="sort" className="text-[0.7rem] text-cocoa/50">
                Sort
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="field !min-h-[36px] !w-auto !rounded-full !border-cocoa/18 !py-1 !pl-3 !pr-2 !text-[0.72rem]"
              >
                <option value="featured">Featured</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
              </select>
            </div>
          </div>

          {showFilters && (
            <div
              id="shop-filters"
              className="max-h-[60svh] overflow-y-auto border-t border-cocoa/10 pb-5 pt-4"
              aria-label="Product filters"
              role="region"
            >
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <fieldset className="sm:hidden">
                  <legend className="mb-2 text-[0.74rem] font-semibold">Collection</legend>
                  <div className="flex flex-wrap gap-2">
                    {[{ slug: 'all', name: '' }, ...collections].map((c) => (
                      <button
                        key={c.slug}
                        className="chip !min-h-[34px] !px-3 !text-[0.7rem]"
                        data-active={collection === c.name}
                        aria-pressed={collection === c.name}
                        onClick={() => pickCollection(c.name)}
                      >
                        {c.name || 'All'}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="mb-2 text-[0.74rem] font-semibold">Cocoa %</legend>
                  <div className="flex flex-wrap gap-2">
                    {cocoaOptions.map((pct) => (
                      <button
                        key={pct}
                        className="chip !min-h-[34px] !px-3 !text-[0.7rem]"
                        data-active={cocoa === pct}
                        aria-pressed={cocoa === pct}
                        onClick={() => pickCocoa(cocoa === pct ? null : pct)}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="mb-2 text-[0.74rem] font-semibold">Dietary</legend>
                  <div className="flex flex-wrap gap-2">
                    {availableDiets.map((d) => (
                      <button
                        key={d.id}
                        className="chip !min-h-[34px] !px-3 !text-[0.7rem]"
                        data-active={diets.includes(d.id)}
                        aria-pressed={diets.includes(d.id)}
                        onClick={() => toggleDiet(d.id)}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="mb-2 text-[0.74rem] font-semibold">Occasion</legend>
                  <div className="flex flex-wrap gap-2">
                    {occasions.map((o) => (
                      <button
                        key={o.id}
                        className="chip !min-h-[34px] !px-3 !text-[0.7rem]"
                        data-active={occasion.includes(o.id)}
                        aria-pressed={occasion.includes(o.id)}
                        onClick={() => setOccasion((list) => toggled(list, o.id))}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="mb-2 text-[0.74rem] font-semibold">Price</legend>
                  <div className="flex flex-wrap gap-2">
                    {priceBands.map((b) => (
                      <button
                        key={b.id}
                        className="chip !min-h-[34px] !px-3 !text-[0.7rem]"
                        data-active={band === b.id}
                        aria-pressed={band === b.id}
                        onClick={() => setBand(band === b.id ? null : b.id)}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[0.72rem] text-cocoa/60">
                  Need help choosing?{' '}
                  <Link to="/contact" className="font-semibold underline underline-offset-4">
                    Ask us
                  </Link>
                </p>
                <div className="flex items-center gap-3">
                  {activeCount > 0 && (
                    <button onClick={reset} className="text-[0.72rem] text-cocoa/65 underline underline-offset-2">
                      Clear all
                    </button>
                  )}
                  <button
                    onClick={() => setShowFilters(false)}
                    className="chip !min-h-[34px] !px-4 !text-[0.72rem]"
                    data-active="true"
                  >
                    Show {filtered.length}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <section className="bg-cream pad-x pb-24 pt-8 text-cocoa on-cream">
        <div className="shop-frame">
          <div>
            <div className="mb-5 flex items-baseline justify-between gap-4">
              <p className="tnum text-[0.78rem] text-cocoa/55" aria-live="polite">
                {filtered.length} product{filtered.length === 1 ? '' : 's'}
              </p>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-cocoa/25 px-6 py-20 text-center">
                <p className="display text-[1.8rem]">Nothing matches that yet.</p>
                <p className="mx-auto mt-2 max-w-[34ch] text-[0.84rem] text-cocoa/60">
                  We make small batches, so the counter changes. Try removing a filter, or tell us what you are
                  looking for.
                </p>
                <button onClick={reset} className="btn mt-6" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="shop-grid">
                {filtered.map((p, i) => (
                  <div
                    key={p.id}
                    style={{
                      animation: prefersReduced() ? undefined : `dropIn .55s var(--ease-out-expo) ${i * 0.04}s both`,
                    }}
                  >
                    <Reveal delay={0}>
                      <ProductCard product={p} index={i} />
                    </Reveal>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-16 grid gap-6 rounded-2xl bg-ganache p-6 text-cream sm:grid-cols-3 sm:p-8">
              {[
                ['Insulated packing', 'Every box ships with a cool pack and a heat-safety note.'],
                ['Freshness date', 'Each bar is stamped with its batch and best-before date.'],
                ['Free over ' + formatINR(1499), 'Pan-India, 2–5 days. Kerala and metro next-day.'],
              ].map(([t, d]) => (
                <div key={t}>
                  <p className="text-[0.8rem] font-semibold text-gold">{t}</p>
                  <p className="mt-1 text-[0.78rem] leading-relaxed text-milk/60">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
