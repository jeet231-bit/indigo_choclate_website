import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Hero } from '../components/Hero'
import { HeatSafeBadge, Marquee, MaskLines, ProductCard, Reveal, SectionHead } from '../components/UI'
import { BoxBuilder } from '../components/BoxBuilder'
import ProductArt from '../components/ProductArt'
import { business } from '../content/business'
import { site } from '../data/site'
import { products, formatINR } from '../data/products'
import { PageMeta } from '../lib/seo'
import { Walkthrough } from '../motion/Walkthrough'
import { ShelfSection } from '../motion/Shelf'
import { FoilScratch } from '../motion/FoilScratch'

export default function Home() {
  return (
    <div id="home-root" className="relative overflow-x-clip">
      <PageMeta
        title="Kaaru — Slow-made chocolate from Idukki"
        description="Single-origin Indian chocolate from Idukki, Kerala. Made by hand in small batches in Kochi. Bars, bonbons, gift boxes and corporate hampers."
      />

      <Hero />
      <IntroBand />
      <ShelfSection />
      <Walkthrough />
      <Bestsellers />
      <GiftingSection />
      <NumbersBand />
      <EnquiryBands />
      <Founder />
      <Reviews />
      <Instagram />
      <NewsletterBand />
    </div>
  )
}

/* ---------------- intro ---------------- */
function IntroBand() {
  return (
    <section className="relative bg-cream pad-x py-20 text-cocoa md:py-28 on-cream">
      <div className="shell grid gap-12 md:grid-cols-[1fr_1.25fr] md:items-center md:gap-16">
        <div>
          <p className="eyebrow !text-cocoa/55">{site.originsLine}</p>
          <Reveal>
            <div className="relative mt-6 max-w-[380px]">
              <div className="arch-deep relative aspect-[4/5] overflow-hidden bg-ganache shadow-[0_30px_60px_-30px_rgba(30,18,12,0.55)]">
                <ProductArt art="bar" accent="#C9A45C" />
              </div>
              {/* stamped seal, overlapping the arch */}
              <div className="absolute bottom-10 right-2 grid h-24 w-24 place-items-center rounded-full border border-gold/50 bg-cream text-center shadow-[0_12px_30px_-12px_rgba(30,18,12,0.45)] md:-right-8">
                <span className="text-[0.56rem] font-semibold uppercase leading-[1.5] tracking-[0.18em] text-cocoa/70">
                  Hand
                  <br />
                  tempered
                  <br />
                  <span className="text-gold">Kochi</span>
                </span>
              </div>
              <p className="mt-4 max-w-[30ch] text-[0.78rem] leading-relaxed text-cocoa/60">
                Every bar is poured, tapped and wrapped by hand.
              </p>
            </div>
          </Reveal>
          <dl className="mt-8 grid max-w-[380px] grid-cols-2 border-t border-cocoa/14 text-[0.74rem]">
            {[
              ['Cocoa from', 'Idukki, Kerala'],
              ['Made in', 'Kochi, by hand'],
              ['Ingredients', 'Two, sometimes three'],
              ['Batches', 'Small, dated'],
            ].map(([k, v], i) => (
              <div key={k} className={`border-b border-cocoa/14 py-3 ${i % 2 === 0 ? 'pr-4' : 'border-l pl-4'}`}>
                <dt className="text-[0.58rem] uppercase tracking-[0.16em] text-cocoa/45">{k}</dt>
                <dd className="mt-1 text-cocoa/80">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <MaskLines
            lines={[
              <>
                We make chocolate the <em className="em">slow</em> way,
              </>,
              <>because cocoa has something</>,
              <>to say when you <em className="em">listen.</em></>,
            ]}
            className="display h-section"
          />
          <Reveal delay={0.25}>
            <p className="lede mt-8 !text-cocoa/72">
              Two ingredients, sometimes three. Cocoa we buy directly from growers, ground and tempered by hand. The
              rest is patience — and the knowledge that a bar should taste of the place it came from, not of the
              machine that made it.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ---------------- bestsellers ---------------- */
function Bestsellers() {
  const list = products.filter((p) => p.bestseller).slice(0, 4)
  return (
    <section className="bg-cream pad-x py-20 text-cocoa md:py-28 on-cream">
      <div className="shell">
        <SectionHead
          kicker="On the counter this week"
          title={
            <>
              What everyone <em className="em">takes home</em>
            </>
          }
          aside={
            <div className="text-[0.86rem] text-cocoa/65">
              Bestsellers from the Kochi counter, packed in insulated boxes for the rest of the country.
              <div className="mt-3">
                <Link to="/shop" className="btn-ghost inline-flex text-[0.8rem] font-semibold">
                  All {products.length} products
                </Link>
              </div>
            </div>
          }
        />
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {list.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.07}>
              <ProductCard product={p} index={i} />
            </Reveal>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-start gap-3 border-t border-cocoa/14 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <HeatSafeBadge tone="light" />
          <p className="text-[0.76rem] text-cocoa/55">
            Shipping across India · Free over {formatINR(site.freeShippingThreshold)}
          </p>
        </div>
      </div>
    </section>
  )
}

/* ---------------- gifting ---------------- */
function GiftingSection() {
  return (
    <section id="gifting" className="relative overflow-hidden bg-cocoa pad-x py-20 md:py-28">
      <div className="shell">
        <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <FoilScratch label="Reveal the lid" className="foil-lid rounded-[22px] border border-gold/25" height={240}>
            <div className="px-5 py-8 sm:px-9 sm:py-10">
              <p className="eyebrow">Gifting, without the guesswork</p>
              <h2 className="display mt-3 text-[clamp(2rem,3.8vw,3.1rem)] leading-[0.95] text-cream">
                Build a box <em className="em">that says it</em>
              </h2>
              <p className="mt-3 max-w-[44ch] text-[0.86rem] leading-relaxed text-milk/65">
                Choose four, nine or sixteen pieces. Add a note and we will write it by hand on our letterpress card,
                then tie the box with silk ribbon.
              </p>
            </div>
          </FoilScratch>

          <div className="mx-auto w-full max-w-[320px]">
            <GiftBoxArt />
          </div>
        </div>

        <div className="mt-8 md:mt-10">
          <BoxBuilder />
        </div>
      </div>
    </section>
  )
}

/** Finished gift-box illustration: lid, gold banding and wordmark. */
function GiftBoxArt() {
  return (
    <svg viewBox="0 0 320 240" className="block h-auto w-full" role="img" aria-label="Kaaru gift box">
      <defs>
        <radialGradient id="gbGlow" cx="0.32" cy="0.14" r="0.85">
          <stop offset="0%" stopColor="#5d3a22" />
          <stop offset="60%" stopColor="#2a1a0f" />
          <stop offset="100%" stopColor="#180e08" />
        </radialGradient>
        <linearGradient id="gbLid" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#4a2d1a" />
          <stop offset="100%" stopColor="#2b1a10" />
        </linearGradient>
        <linearGradient id="gbBody" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor="#3b2416" />
          <stop offset="100%" stopColor="#20130c" />
        </linearGradient>
        <linearGradient id="gbGold" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#f0d6a4" />
          <stop offset="45%" stopColor="#c9a45c" />
          <stop offset="100%" stopColor="#a9863f" />
        </linearGradient>
        <radialGradient id="gbSheen" cx="0.3" cy="0.1" r="0.7">
          <stop offset="0%" stopColor="#fff1d6" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#fff1d6" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="320" height="240" rx="20" fill="url(#gbGlow)" />
      <ellipse cx="160" cy="206" rx="118" ry="16" fill="#0c0705" opacity="0.55" />

      {/* body */}
      <path d="M62 108h196v86a10 10 0 0 1-10 10H72a10 10 0 0 1-10-10Z" fill="url(#gbBody)" />
      <path d="M62 108h196v10H62Z" fill="#5a3720" opacity="0.5" />

      {/* lid */}
      <rect x="50" y="86" width="220" height="34" rx="7" fill="url(#gbLid)" />
      <rect x="50" y="86" width="220" height="9" rx="4" fill="#6a452b" opacity="0.55" />
      <rect x="50" y="86" width="220" height="34" rx="7" fill="url(#gbSheen)" />

      {/* gold bands */}
      <rect x="146" y="86" width="28" height="34" fill="url(#gbGold)" opacity="0.92" />
      <rect x="146" y="120" width="28" height="84" fill="url(#gbGold)" opacity="0.86" />

      {/* hairline frame on the lid */}
      <rect x="64" y="96" width="64" height="14" rx="7" fill="#0e0805" opacity="0.35" />
      <rect x="192" y="96" width="64" height="14" rx="7" fill="#0e0805" opacity="0.35" />

      {/* label plaque */}
      <rect x="76" y="158" width="168" height="42" rx="5" fill="#f2e6d2" opacity="0.94" />
      <rect x="82" y="164" width="156" height="30" rx="3" fill="none" stroke="#c9a45c" strokeOpacity="0.55" />
      <text
        x="160"
        y="184"
        textAnchor="middle"
        fontFamily="Fraunces Variable, Georgia, serif"
        fontSize="15"
        letterSpacing="4"
        fill="#2a1a12"
      >
        KAARU
      </text>
      <text
        x="160"
        y="218"
        textAnchor="middle"
        fontFamily="Manrope Variable, system-ui, sans-serif"
        fontSize="6.5"
        letterSpacing="2.6"
        fill="#c9a45c"
        opacity="0.8"
      >
        KOCHI · KERALA
      </text>
    </svg>
  )
}

/* ---------------- numbers ---------------- */
function NumbersBand() {
  const facts = [
    { value: 5, label: 'stages from bean to bar' },
    { value: 2, label: 'ingredients in the 70% bar' },
    { value: 40, label: 'bars per hand-finished batch' },
    { value: 3, label: 'kinds of box, built to order' },
  ]
  return (
    <section className="bg-ganache pad-x py-16 md:py-20">
      <div className="shell hairline-list grid grid-cols-2 md:grid-cols-4">
        {facts.map((f) => (
          <div key={f.label} className="px-1 py-6 md:px-6">
            <p className="display text-[clamp(2.4rem,5vw,4rem)] leading-none text-gold tnum">{f.value}</p>
            <p className="mt-2 text-[0.72rem] leading-snug text-milk/55">{f.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ---------------- corporate + wholesale ---------------- */
function EnquiryBands() {
  return (
    <section className="bg-cream text-cocoa on-cream">
      <div className="grid lg:grid-cols-2">
        <div className="relative overflow-hidden border-b border-cocoa/14 pad-x py-16 lg:border-b-0 lg:border-r lg:py-24">
          <div className="pointer-events-none absolute -right-16 top-6 h-52 w-52 opacity-25">
            <ProductArt art="corporate" accent="#C9A45C" />
          </div>
          <p className="eyebrow !text-cocoa/55">Corporate gifting</p>
          <MaskLines
            lines={[
              <>Boxes that arrive</>,
              <>
                feeling <em className="em">considered.</em>
              </>,
            ]}
            className="display mt-5 text-[clamp(2rem,3.6vw,3.2rem)] leading-[0.95]"
          />
          <p className="mt-5 max-w-[40ch] text-[0.88rem] leading-relaxed text-cocoa/68">
            Printed sleeves, foil-stamped cards, ribbon in your colour. From {site.corporateMoq} boxes, with a
            minimum of ten working days. We can build one assortment or several by team.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[0.76rem] text-cocoa/60">
            <li>MOQ {site.corporateMoq} boxes</li>
            <li>10 working days</li>
            <li>Pan-India dispatch</li>
          </ul>
          <Link
            to="/corporate"
            className="btn mt-8"
            style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}
          >
            Enquire about corporate gifting
          </Link>
        </div>

        <div className="relative overflow-hidden pad-x py-16 lg:py-24">
          <div className="pointer-events-none absolute -right-16 bottom-0 h-52 w-52 opacity-20">
            <ProductArt art="hamper" accent="#7A5468" />
          </div>
          <p className="eyebrow !text-cocoa/55">Retail & distribution</p>
          <MaskLines
            lines={[
              <>A counter that</>,
              <>
                keeps <em className="em">giving.</em>
              </>,
            ]}
            className="display mt-5 text-[clamp(2rem,3.6vw,3.2rem)] leading-[0.95]"
          />
          <p className="mt-5 max-w-[40ch] text-[0.88rem] leading-relaxed text-cocoa/68">
            We work with specialty grocers, cafés, hotel patisseries and regional distributors. A simple
            application, a shelf-life conversation, and a first order we pack ourselves.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[0.76rem] text-cocoa/60">
            <li>Retail & café</li>
            <li>Hotel & airline</li>
            <li>Regional distribution</li>
          </ul>
          <Link to="/wholesale" className="btn btn-outline mt-8">
            Apply to stock Kaaru
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ---------------- studio note ---------------- */
function Founder() {
  const hasFounder = Boolean(business.founderName && business.founderStory)
  return (
    <section className="relative bg-cocoa pad-x py-20 md:py-28">
      <div className="shell grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
        <div className="relative">
          <div className="arch-deep relative aspect-[3/4] overflow-hidden bg-ganache">
            <StudioStill />
          </div>
          <div className="mt-4 flex items-center gap-3">
            <span className="h-px flex-1 bg-gold/30" />
            <span className="text-[0.62rem] uppercase tracking-[0.2em] text-gold/70">{site.originsLine}</span>
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <p className="eyebrow mb-5">{hasFounder ? 'A note from the founder' : 'From the studio'}</p>
          <MaskLines
            lines={
              hasFounder
                ? [<>Why we make</>, <>chocolate <em className="em">this way.</em></>]
                : [<>A small workshop,</>, <>a long <em className="em">conversation.</em></>]
            }
            className="display text-[clamp(1.8rem,3.4vw,3rem)] leading-[1.02]"
          />
          <Reveal delay={0.2}>
            <div className="mt-7 space-y-4 text-[0.9rem] leading-relaxed text-milk/68">
              {hasFounder ? (
                <>
                  <p>{business.founderStory}</p>
                  {business.sourcingDetails ? <p>{business.sourcingDetails}</p> : null}
                </>
              ) : (
                <>
                  <p>
                    We started with a small granite melanger and a stubborn idea: that cocoa grown in Kerala could
                    stand on its own, with nothing added to hide behind.
                  </p>
                  <p>
                    Today the workshop is still small on purpose. We buy cocoa directly from growers in the hills of
                    Idukki, roast in short batches, and finish every bar by hand — which is slower, and the only way
                    we know to keep the fruit in the chocolate.
                  </p>
                </>
              )}
            </div>
            <p className="display mt-6 text-[1.6rem] italic text-gold">
              {hasFounder ? business.founderName : '— The Kaaru studio, Kochi'}
            </p>
            {hasFounder ? (
              <p className="mt-1 text-[0.68rem] uppercase tracking-[0.16em] text-milk/40">
                Founder{business.foundingYear ? ` · est. ${business.foundingYear}` : ''}
              </p>
            ) : null}
            <Link to="/story" className="btn btn-outline mt-6">
              Read our story
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/** Warm, softly lit studio scene — no portrait claim. */
function StudioStill() {
  return (
    <svg viewBox="0 0 300 400" className="h-full w-full" aria-hidden preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="stBg" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#5a3a22" />
          <stop offset="55%" stopColor="#26160d" />
          <stop offset="100%" stopColor="#150c08" />
        </linearGradient>
        <radialGradient id="stKey" cx="0.3" cy="0.15" r="0.8">
          <stop offset="0%" stopColor="#ffe6bd" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#ffe6bd" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="stGold" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#f0d6a4" />
          <stop offset="60%" stopColor="#c9a45c" />
          <stop offset="100%" stopColor="#8f7234" />
        </linearGradient>
        <linearGradient id="stSlab" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#8d8377" />
          <stop offset="100%" stopColor="#4d453d" />
        </linearGradient>
      </defs>
      <rect width="300" height="400" fill="url(#stBg)" />
      <rect width="300" height="400" fill="url(#stKey)" />
      <polygon points="0,300 300,250 300,400 0,400" fill="url(#stSlab)" opacity="0.8" />
      <polygon points="0,300 300,250 300,272 0,322" fill="#c9bcae" opacity="0.35" />
      <ellipse cx="150" cy="316" rx="96" ry="16" fill="#0b0604" opacity="0.5" />
      {/* bar on the slab */}
      <g transform="translate(150 300) rotate(-6)">
        <rect x="-84" y="-30" width="168" height="60" rx="6" fill="#3a1f11" />
        <rect x="-84" y="-30" width="168" height="60" rx="6" fill="url(#stGold)" opacity="0.12" />
        <rect x="-74" y="-22" width="70" height="44" rx="4" fill="#552c16" />
        <rect x="2" y="-22" width="70" height="44" rx="4" fill="#4a2512" />
        <rect x="-74" y="-22" width="70" height="12" rx="4" fill="#fff1d6" opacity="0.12" />
        <rect x="2" y="-22" width="70" height="12" rx="4" fill="#fff1d6" opacity="0.09" />
      </g>
      {/* tempering knife + paper */}
      <rect x="34" y="344" width="96" height="26" rx="3" fill="#f2e6d2" opacity="0.9" transform="rotate(-4 34 344)" />
      <rect x="120" y="330" width="8" height="54" rx="4" fill="url(#stGold)" opacity="0.85" transform="rotate(14 120 330)" />
      <rect x="122" y="326" width="6" height="16" rx="3" fill="#5a4030" transform="rotate(14 120 330)" />
      <circle cx="236" cy="104" r="30" fill="#f5dfb6" opacity="0.1" />
      <circle cx="236" cy="104" r="18" fill="#f5dfb6" opacity="0.12" />
    </svg>
  )
}

/* ---------------- reviews ---------------- */
function Reviews() {
  return (
    <section className="bg-cream pad-x py-20 text-cocoa md:py-24 on-cream">
      <div className="shell grid gap-10 md:grid-cols-[1fr_1.1fr] md:items-center md:gap-16">
        <div>
          <p className="eyebrow !text-cocoa/55">Reviews</p>
          <MaskLines
            lines={[
              <>Be the first</>,
              <>
                to <em className="em">review.</em>
              </>,
            ]}
            className="display mt-4 text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[0.94]"
          />
          <p className="mt-5 max-w-[34ch] text-[0.88rem] leading-relaxed text-cocoa/65">
            We have not collected reviews yet. When you have eaten your first bar, we would like to hear exactly what
            you thought — no filter, no incentive.
          </p>
          <Link
            to="/contact"
            className="btn mt-7"
            style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}
          >
            Write a review
          </Link>
        </div>
        <div className="rounded-[20px] border border-dashed border-cocoa/25 p-8 text-center">
          <div className="mx-auto flex h-14 items-center justify-center gap-1.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <svg key={i} width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M12 3.5l2.6 5.6 6 .7-4.5 4.1 1.2 5.9L12 16.9 6.7 19.8l1.2-5.9L3.4 9.8l6-.7L12 3.5Z"
                  stroke="#1e120c"
                  strokeOpacity="0.28"
                  strokeWidth="1.2"
                />
              </svg>
            ))}
          </div>
          <p className="mt-5 display text-[1.5rem] leading-tight">No reviews yet</p>
          <p className="mx-auto mt-2 max-w-[30ch] text-[0.8rem] text-cocoa/55">
            We will publish verified reviews only — with the customer&rsquo;s name and the product they bought.
          </p>
        </div>
      </div>
    </section>
  )
}

/* ---------------- instagram ---------------- */
function Instagram() {
  const tiles = [
    { art: 'bar' as const, accent: '#C9A45C', cap: 'Tempering, 8am' },
    { art: 'bonbons' as const, accent: '#B8344F', cap: 'Raspberry season' },
    { art: 'praline' as const, accent: '#8DA35B', cap: 'Pistachio, stone-ground' },
    { art: 'hamper' as const, accent: '#7A5468', cap: 'Ready for Diwali' },
  ]
  return (
    <section className="bg-cocoa pad-x py-20 md:py-24">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-3">From the studio</p>
            <MaskLines
              lines={[
                <>
                  @kaaru<span className="em">chocolate</span>
                </>,
              ]}
              className="display text-[clamp(1.9rem,3.4vw,2.8rem)]"
            />
          </div>
          <a
            href={site.social.instagram}
            target="_blank"
            rel="noreferrer"
            className="text-[0.78rem] text-milk/60 link-u"
          >
            Follow on Instagram
          </a>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {tiles.map((t, i) => (
            <a
              key={i}
              href={site.social.instagram}
              target="_blank"
              rel="noreferrer"
              className="group relative aspect-square overflow-hidden rounded-[14px] bg-ganache"
              aria-label={`Instagram: ${t.cap}`}
            >
              <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-105">
                <ProductArt art={t.art} accent={t.accent} />
              </div>
              <div className="absolute inset-0 bg-cocoa/25 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <p className="absolute inset-x-0 bottom-0 translate-y-2 p-3 text-[0.68rem] text-cream/85 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                {t.cap}
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------------- newsletter ---------------- */
function NewsletterBand() {
  const offer = business.firstOrderOffer
  return (
    <section className="relative overflow-hidden bg-ganache pad-x py-16 md:py-20">
      <Marquee items={['Single origin', 'Hand finished', 'Idukki, Kerala']} className="opacity-25" duration={60} />
      <div className="shell relative mt-10 grid gap-8 md:grid-cols-[0.95fr_1.05fr] md:items-center">
        <div>
          <h2 className="display text-[clamp(2rem,3.6vw,3rem)] leading-[0.95]">
            Something for
            <br />
            your first <em className="em">box.</em>
          </h2>
          <p className="mt-3 max-w-[36ch] text-[0.86rem] text-milk/60">
            A short letter when a new harvest lands or a flavour returns. No more than twice a month.
          </p>
          <div className="mt-6 max-w-[420px]">
            <FoilScratch label="Reveal the offer" className="foil-card rounded-[16px] border border-gold/25" height={132}>
              <div className="px-5 py-6">
                <p className="eyebrow !text-cocoa/50">{offer ? 'First order' : 'The letter'}</p>
                <p className="display mt-2 text-[1.2rem] leading-tight text-cocoa">
                  {offer ?? 'Early word on new batches and seasonal boxes'}
                </p>
                {offer ? (
                  <p className="mt-2 text-[0.68rem] text-cocoa/55">One per person. Applied at checkout.</p>
                ) : null}
              </div>
            </FoilScratch>
          </div>
        </div>
        <NewsletterInline />
      </div>
    </section>
  )
}

function NewsletterInline() {
  const [sent, setSent] = useState(false)
  const [email, setEmail] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setSent(true)
      }}
      className="w-full"
    >
      {sent ? (
        <p className="rounded-xl border border-gold/40 bg-gold/10 px-4 py-4 text-[0.86rem] text-gold">
          You&rsquo;re on the list. Check {email || 'your inbox'} for a note from the studio.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="home-newsletter" className="sr-only">
              Email address
            </label>
            <input
              id="home-newsletter"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              className="field flex-1"
            />
            <button className="btn shrink-0" type="submit">
              Join the list
            </button>
          </div>
          <p className="mt-2 text-[0.68rem] text-milk/40">
            Unsubscribe in a click. We never sell your details.
          </p>
        </>
      )}
    </form>
  )
}

/* ---------------- newsletter ---------------- */