import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { products, formatINR, dietFacts, type Product } from '../data/products'
import { collections } from '../data/site'
import { ProductCard, MaskLines, Reveal } from '../components/UI'
import { PageMeta } from '../lib/seo'
import { cn, prefersReduced } from '../lib/motion'

const dietOptions = [
  { id: 'vegan', label: 'Vegan' },
  { id: 'sugar-free', label: 'Sugar-free' },
  { id: 'nut-free', label: 'Nut-free' },
  { id: 'gluten-free', label: 'Gluten-free' },
] as const

const occasions = [
  { id: 'everyday', label: 'Everyday' },
  { id: 'gifting', label: 'Gifting' },
  { id: 'festive', label: 'Festive' },
  { id: 'corporate', label: 'Corporate' },
] as const

const priceBands = [
  { id: 'u600', label: 'Under ₹600', test: (p: Product) => p.price < 600 },
  { id: '600-1500', label: '₹600–1,500', test: (p: Product) => p.price >= 600 && p.price <= 1500 },
  { id: 'o1500', label: 'Above ₹1,500', test: (p: Product) => p.price > 1500 },
] as const

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const initialCollection = params.get('collection') ?? ''
  const [collection, setCollection] = useState<string>(initialCollection)
  const [diets, setDiets] = useState<string[]>(params.get('diet') ? [params.get('diet')!] : [])
  const [occasion, setOccasion] = useState<string[]>([])
  const [band, setBand] = useState<string | null>(null)
  const [sort, setSort] = useState<'featured' | 'low' | 'high'>('featured')
  const [showFilters, setShowFilters] = useState(false)

  const toggle = (list: string[], set: (v: string[]) => void, id: string) => {
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
    set(next)
    setParams((p) => {
      if (id === 'vegan' || id === 'sugar-free' || id === 'nut-free' || id === 'gluten-free') {
        next.length ? p.set('diet', next.join(',')) : p.delete('diet')
      }
      return p
    })
  }

  const filtered = useMemo(() => {
    let list = products.slice()
    if (collection) list = list.filter((p) => p.collection === collection)
    if (diets.length)
      list = list.filter((p) => {
        const f = dietFacts(p)
        return diets.every((d) =>
          d === 'vegan' ? f.vegan : d === 'sugar-free' ? f.sugarFree : d === 'nut-free' ? f.nutFree : f.glutenFree,
        )
      })
    if (occasion.length) list = list.filter((p) => occasion.some((o) => p.occasion.includes(o as never)))
    if (band) {
      const b = priceBands.find((x) => x.id === band)
      if (b) list = list.filter(b.test)
    }
    if (sort === 'low') list.sort((a, b) => a.price - b.price)
    if (sort === 'high') list.sort((a, b) => b.price - a.price)
    return list
  }, [collection, diets, occasion, band, sort])

  const activeCount = (collection ? 1 : 0) + diets.length + occasion.length + (band ? 1 : 0)

  const reset = () => {
    setCollection('')
    setDiets([])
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
              <MaskLines lines={[<>All <em className="em">chocolate</em></>]} className="display mt-3 text-[clamp(2.8rem,7vw,6rem)]" />
            </div>
            <p className="max-w-[34ch] text-[0.86rem] leading-relaxed text-cocoa/65">
              Everything is made in Kochi and packed within 48 hours of your order. Prices include GST.
            </p>
          </div>
        </div>
      </header>

      <div className="sticky top-[var(--header-h)] z-30 border-y border-cocoa/12 bg-cream/92 text-cocoa backdrop-blur-xl">
        <div className="shell pad-x flex items-center gap-3 overflow-x-auto py-3" style={{ scrollbarWidth: 'none' }}>
          <button className="chip shrink-0" data-active={collection === ''} onClick={() => setCollection('')}>
            All
          </button>
          {collections.map((c) => (
            <button
              key={c.slug}
              className="chip shrink-0"
              data-active={collection === c.name}
              aria-pressed={collection === c.name}
              onClick={() => setCollection(collection === c.name ? '' : c.name)}
            >
              {c.name}
            </button>
          ))}
          <span className="mx-1 h-5 w-px shrink-0 bg-cocoa/15" />
          {dietOptions.slice(0, 3).map((d) => (
            <button
              key={d.id}
              className="chip shrink-0"
              data-active={diets.includes(d.id)}
              aria-pressed={diets.includes(d.id)}
              onClick={() => toggle(diets, setDiets, d.id)}
            >
              {d.label}
            </button>
          ))}
          <button
            className="chip shrink-0 lg:hidden"
            data-active={showFilters}
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
          >
            Filters {activeCount > 0 && `(${activeCount})`}
          </button>
          <div className="ml-auto hidden shrink-0 items-center gap-2 lg:flex">
            <label htmlFor="sort" className="text-[0.7rem] text-cocoa/50">
              Sort
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="field !min-h-[38px] !w-auto !rounded-full !border-cocoa/18 !py-1 !text-[0.74rem]"
            >
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </div>
        </div>
      </div>

      <section className="bg-cream pad-x pb-24 pt-8 text-cocoa on-cream">
        <div className="shell grid gap-8 lg:grid-cols-[220px_1fr] lg:gap-12">
          {/* filters */}
          <aside
            className={cn('lg:block', showFilters ? 'block' : 'hidden')}
            aria-label="Product filters"
          >
            <div className="lg:sticky lg:top-[calc(var(--header-h)+70px)]">
              <div className="flex items-center justify-between">
                <p className="text-[0.68rem] uppercase tracking-[0.18em] text-cocoa/50">Refine</p>
                {activeCount > 0 && (
                  <button onClick={reset} className="text-[0.7rem] text-cocoa/60 underline underline-offset-2">
                    Clear all
                  </button>
                )}
              </div>

              <fieldset className="mt-6">
                <legend className="mb-3 text-[0.78rem] font-semibold">Cocoa %</legend>
                <div className="flex flex-wrap gap-2">
                  {[45, 52, 64, 68, 70, 78].map((pct) => (
                    <button
                      key={pct}
                      className="chip !min-h-[34px] !px-3 !text-[0.7rem]"
                      data-active={params.get('cocoa') === String(pct)}
                      onClick={() =>
                        setParams((sp) => {
                          sp.get('cocoa') === String(pct) ? sp.delete('cocoa') : sp.set('cocoa', String(pct))
                          return sp
                        })
                      }
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-6">
                <legend className="mb-3 text-[0.78rem] font-semibold">Dietary</legend>
                <div className="flex flex-wrap gap-2">
                  {dietOptions.map((d) => (
                    <button
                      key={d.id}
                      className="chip !min-h-[34px] !px-3 !text-[0.7rem]"
                      data-active={diets.includes(d.id)}
                      aria-pressed={diets.includes(d.id)}
                      onClick={() => toggle(diets, setDiets, d.id)}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-6">
                <legend className="mb-3 text-[0.78rem] font-semibold">Occasion</legend>
                <div className="flex flex-wrap gap-2">
                  {occasions.map((o) => (
                    <button
                      key={o.id}
                      className="chip !min-h-[34px] !px-3 !text-[0.7rem]"
                      data-active={occasion.includes(o.id)}
                      aria-pressed={occasion.includes(o.id)}
                      onClick={() => toggle(occasion, setOccasion, o.id)}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-6">
                <legend className="mb-3 text-[0.78rem] font-semibold">Price</legend>
                <div className="flex flex-col items-start gap-2">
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

              <div className="mt-8 rounded-xl border border-cocoa/15 p-4">
                <p className="text-[0.74rem] leading-relaxed text-cocoa/65">
                  Need help choosing? Tell us who it is for and we will suggest three.
                </p>
                <a href="/contact" className="mt-2 inline-block text-[0.74rem] font-semibold underline underline-offset-4">
                  Ask us
                </a>
              </div>
            </div>
          </aside>

          <div>
            <div className="mb-5 flex items-baseline justify-between gap-4">
              <p className="tnum text-[0.78rem] text-cocoa/55" aria-live="polite">
                {filtered.length} product{filtered.length === 1 ? '' : 's'}
              </p>
              <div className="flex items-center gap-2 lg:hidden">
                <label htmlFor="sort-m" className="text-[0.7rem] text-cocoa/50">
                  Sort
                </label>
                <select
                  id="sort-m"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as typeof sort)}
                  className="field !min-h-[36px] !w-auto !rounded-full !border-cocoa/18 !py-1 !text-[0.72rem]"
                >
                  <option value="featured">Featured</option>
                  <option value="low">Price ↑</option>
                  <option value="high">Price ↓</option>
                </select>
              </div>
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
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-3">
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
