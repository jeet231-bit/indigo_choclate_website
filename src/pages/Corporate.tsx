import { useState } from 'react'
import { Link } from 'react-router-dom'
import { HeatSafeBadge, MaskLines, Reveal } from '../components/UI'
import ProductArt from '../components/ProductArt'
import { hasEmail, mailtoHref, site, whatsappHref } from '../data/site'
import { business } from '../content/business'
import { PageMeta } from '../lib/seo'
import { track } from '../lib/motion'

export function EnquirySuccess({ kind, onReset }: { kind: string; onReset: () => void }) {
  return (
    <div className="rounded-2xl border border-gold/40 bg-gold/[0.07] p-6">
      <p className="display text-[1.5rem] leading-tight text-cream">Your {kind} is with us.</p>
      <p className="mt-2 text-[0.84rem] leading-relaxed text-milk/70">
        Nothing was sent from this preview. Write to us directly and we will reply within one working day.
      </p>
      <button onClick={onReset} className="btn btn-outline mt-4 !min-h-[42px] !text-[0.76rem]">
        Send another
      </button>
    </div>
  )
}

const field = 'field !border-cream/20 text-cream placeholder:text-milk/30'
const label = 'field-label !text-milk/50'

export default function Corporate() {
  const [sent, setSent] = useState(false)
  return (
    <>
      <PageMeta
        title="Corporate gifting"
        description="Custom-branded chocolate boxes from 50 units: printed sleeves, foil-stamped cards, ribbons in your colour. Pan-India dispatch with insulated packaging."
      />

      <header className="relative overflow-hidden bg-cocoa pad-x pb-16 pt-[calc(var(--header-h)+3.5rem)]">
        <div className="shell grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="eyebrow">For teams, clients &amp; partners</p>
            <MaskLines
              lines={[<>Corporate gifting,</>, <>done <em className="em">properly.</em></>]}
              className="display mt-4 text-[clamp(2.6rem,6.4vw,5.6rem)]"
            />
            <p className="lede mt-6 !text-[0.95rem]">
              From {site.corporateMoq} boxes upward. Same four hands that make the chocolate pack your order — no
              relabelled stock, no third-party line.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <span className="rounded-full border border-gold/35 px-3 py-1.5 text-[0.68rem] text-gold">MOQ {site.corporateMoq} boxes</span>
              <span className="rounded-full border border-cream/20 px-3 py-1.5 text-[0.68rem] text-milk/65">10 working days</span>
              <span className="rounded-full border border-cream/20 px-3 py-1.5 text-[0.68rem] text-milk/65">Pan-India</span>
              <HeatSafeBadge />
            </div>
          </div>
          <div className="relative hidden aspect-[4/3] lg:block">
            <ProductArt art="corporate" accent="#C9A45C" />
          </div>
        </div>
      </header>

      <section className="bg-cream pad-x py-16 text-cocoa on-cream md:py-20">
        <div className="shell grid gap-10 md:grid-cols-3">
          {[
            ['Custom sleeve', 'Your logo on a printed paper sleeve, foil-stamped in gold, copper or blind deboss.'],
            ['Ribbon & card', 'Mulberry silk ribbon in your brand colour. A letterpress card with your message.'],
            ['Assortment', 'One blend for everyone, or different boxes per team. Allergen-aware options on request.'],
          ].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.07}>
              <p className="tnum text-[0.66rem] text-cocoa/40">0{i + 1}</p>
              <h2 className="display mt-2 text-[1.5rem] leading-tight">{t}</h2>
              <p className="mt-2 text-[0.85rem] leading-relaxed text-cocoa/65">{d}</p>
            </Reveal>
          ))}
        </div>
        <div className="shell mt-12 grid gap-8 border-t border-cocoa/14 pt-8 sm:grid-cols-3">
          {[
            ['Who it is for', 'Employees, clients, speakers, festival lists, onboarding kits.'],
            ['Lead times', 'Ten working days after artwork approval. Peak season: four weeks.'],
            ['What we need', 'Logo file, quantity, delivery city, and the date it must arrive.'],
          ].map(([t, d]) => (
            <div key={t}>
              <p className="text-[0.68rem] uppercase tracking-[0.16em] text-cocoa/45">{t}</p>
              <p className="mt-2 text-[0.84rem] leading-relaxed text-cocoa/68">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ganache pad-x py-16 md:py-24">
        <div className="shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="eyebrow mb-3">Enquiry</p>
            <MaskLines lines={[<>Tell us the shape</>, <>of the <em className="em">order.</em></>]} className="display text-[clamp(1.9rem,3.6vw,2.9rem)]" />
            <p className="mt-5 max-w-[36ch] text-[0.86rem] leading-relaxed text-milk/62">
              The more you tell us, the more useful our reply. We answer every enquiry by hand, usually within one
              working day.
            </p>
            <div className="mt-6 space-y-2 text-[0.8rem] text-milk/60">
              {hasEmail ? (
                <p>
                  Email:{' '}
                  <a href={mailtoHref!} className="link-u text-cream">{business.email}</a>
                </p>
              ) : null}
              {whatsappHref ? (
                <p>
                  WhatsApp:{' '}
                  <a href={whatsappHref} target="_blank" rel="noreferrer" className="link-u text-cream">
                    {business.whatsapp}
                  </a>
                </p>
              ) : null}
              {!hasEmail && !whatsappHref ? (
                <p>Send the form and we will reply within one working day.</p>
              ) : null}
            </div>
          </div>

          {sent ? (
            <EnquirySuccess kind="corporate enquiry" onReset={() => setSent(false)} />
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                track('enquiry_submitted', { type: 'corporate' })
                setSent(true)
              }}
              className="grid gap-4 sm:grid-cols-2"
            >
              <div className="sm:col-span-2">
                <label className={label} htmlFor="c-company">Company</label>
                <input id="c-company" required className={field} placeholder="Company name" />
              </div>
              <div>
                <label className={label} htmlFor="c-name">Your name</label>
                <input id="c-name" required className={field} placeholder="Full name" />
              </div>
              <div>
                <label className={label} htmlFor="c-email">Work email</label>
                <input id="c-email" type="email" required className={field} placeholder="you@company.com" />
              </div>
              <div>
                <label className={label} htmlFor="c-qty">Quantity</label>
                <input id="c-qty" type="number" min={site.corporateMoq} step={10} required className={field} placeholder={`${site.corporateMoq}+`} />
              </div>
              <div>
                <label className={label} htmlFor="c-budget">Budget per box (₹)</label>
                <input id="c-budget" type="number" min={0} className={field} placeholder="1,200" />
              </div>
              <div>
                <label className={label} htmlFor="c-date">Delivery date needed</label>
                <input id="c-date" type="date" required className={field} />
              </div>
              <div>
                <label className={label} htmlFor="c-city">Delivery city</label>
                <input id="c-city" required className={field} placeholder="Bengaluru" />
              </div>
              <div className="sm:col-span-2">
                <label className={label} htmlFor="c-branding">Branding needs</label>
                <textarea id="c-branding" rows={3} className={`${field} resize-none`} placeholder="Printed sleeve, gold foil card, green ribbon; assortment for 20 boxes." />
              </div>
              <div className="sm:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-[36ch] text-[0.66rem] leading-relaxed text-milk/40">
                  Demo form — nothing is sent. We never share your details.
                </p>
                <button className="btn">Send enquiry</button>
              </div>
            </form>
          )}
        </div>
      </section>

      <div className="bg-cream pad-x py-10 text-cocoa on-cream">
        <div className="shell flex flex-wrap items-center justify-between gap-4">
          <p className="text-[0.86rem] text-cocoa/65">Stocking a shelf rather than sending a gift? See wholesale.</p>
          <Link to="/wholesale" className="btn" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>
            Wholesale &amp; distribution
          </Link>
        </div>
      </div>
    </>
  )
}
