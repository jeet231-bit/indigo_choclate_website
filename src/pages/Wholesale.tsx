import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MaskLines } from '../components/UI'
import ProductArt from '../components/ProductArt'
import { hasEmail, mailtoHref, site, whatsappHref } from '../data/site'
import { business } from '../content/business'
import { PageMeta } from '../lib/seo'
import { track } from '../lib/motion'
import { EnquirySuccess } from './Corporate'

const field = 'field !border-cream/20 text-cream placeholder:text-milk/30'
const label = 'field-label !text-milk/50'
const channels = ['Retail', 'Café', 'Hotel', 'Distributor']

export default function Wholesale() {
  const [sent, setSent] = useState(false)
  const [channel, setChannel] = useState('Retail')

  return (
    <>
      <PageMeta
        title="Wholesale & distribution"
        description="Stock Kaaru chocolate in a specialty grocer, café, hotel or through regional distribution. Apply with GSTIN, city and channel type."
      />

      <header className="bg-cocoa pad-x pb-16 pt-[calc(var(--header-h)+3.5rem)]">
        <div className="shell grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="eyebrow">Wholesale &amp; distribution</p>
            <MaskLines
              lines={[<>A shelf that</>, <>keeps <em className="em">giving.</em></>]}
              className="display mt-4 text-[clamp(2.6rem,6.4vw,5.4rem)]"
            />
            <p className="lede mt-6 !text-[0.95rem]">
              We work with a small number of partners who will store chocolate properly and tell its story well.
              If that sounds like you, we would like to hear from you.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {['Retail & café', 'Hotel & airline', 'Regional distribution', 'Export enquiries'].map((t) => (
                <span key={t} className="rounded-full border border-cream/20 px-3 py-1.5 text-[0.68rem] text-milk/65">
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="relative hidden aspect-square lg:block">
            <ProductArt art="hamper" accent="#C9A45C" />
          </div>
        </div>
      </header>

      <section className="bg-cream pad-x py-16 text-cocoa on-cream md:py-20">
        <div className="shell grid gap-10 lg:grid-cols-3">
          <div>
            <p className="eyebrow !text-cocoa/50">Who can apply</p>
            <ul className="mt-5 space-y-3 text-[0.86rem] leading-relaxed text-cocoa/70">
              <li>Specialty grocers and delis with temperature-controlled shelving.</li>
              <li>Cafés and patisseries that will serve chocolate at 18–20°C.</li>
              <li>Hotels, resorts and airlines with a pastry team.</li>
              <li>Regional distributors with cold-chain capability and a GSTIN.</li>
            </ul>
          </div>
          <div>
            <p className="eyebrow !text-cocoa/50">Terms, briefly</p>
            <ul className="mt-5 space-y-3 text-[0.86rem] leading-relaxed text-cocoa/70">
              <li>Opening order from 60 units, mixed across the range.</li>
              <li>Suggested retail margin 38–45%, depending on channel.</li>
              <li>Shelf life at dispatch: 7 months for bars, 3 weeks for boxes.</li>
              <li>Insulated cases and a shelf-talker kit included with first orders.</li>
            </ul>
          </div>
          <div>
            <p className="eyebrow !text-cocoa/50">Catalogue</p>
            <p className="mt-5 text-[0.86rem] leading-relaxed text-cocoa/70">
              The full trade catalogue includes SKUs, HSN codes, case sizes, MRP and allergen sheets. Download a
              sample below — we will send the current version after your application.
            </p>
            <a
              href="/catalogue/kaaru-trade-catalogue-sample.csv"
              download
              className="btn mt-5"
              style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}
            >
              Download catalogue (CSV)
            </a>
            
          </div>
        </div>
      </section>

      <section className="bg-ganache pad-x py-16 md:py-24">
        <div className="shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p className="eyebrow mb-3">Application</p>
            <MaskLines lines={[<>Tell us about</>, <>your <em className="em">shelf.</em></>]} className="display text-[clamp(1.9rem,3.6vw,2.9rem)]" />
            <p className="mt-5 max-w-[36ch] text-[0.86rem] leading-relaxed text-milk/62">
              We review applications weekly. If it is a fit, we will send trade pricing, a sample box and a
              proposed opening order.
            </p>
            <div className="mt-6 space-y-2 text-[0.8rem] text-milk/60">
              {hasEmail ? (
                <p>
                  Trade desk:{' '}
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
              {!hasEmail && !whatsappHref ? <p>Apply below and we will reply within one working week.</p> : null}
            </div>
          </div>

          {sent ? (
            <EnquirySuccess kind="wholesale application" onReset={() => setSent(false)} />
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                track('enquiry_submitted', { type: 'wholesale', channel })
                setSent(true)
              }}
              className="grid gap-4 sm:grid-cols-2"
            >
              <div>
                <label className={label} htmlFor="w-business">Business name</label>
                <input id="w-business" required className={field} placeholder="Registered name" />
              </div>
              <div>
                <label className={label} htmlFor="w-gstin">GSTIN</label>
                <input id="w-gstin" required className={field} placeholder="32AABCA1234B1ZP" maxLength={15} />
              </div>
              <div>
                <label className={label} htmlFor="w-contact">Contact name</label>
                <input id="w-contact" required className={field} placeholder="Full name" />
              </div>
              <div>
                <label className={label} htmlFor="w-email">Email</label>
                <input id="w-email" type="email" required className={field} placeholder="you@business.com" />
              </div>
              <div>
                <label className={label} htmlFor="w-city">City</label>
                <input id="w-city" required className={field} placeholder="Kochi" />
              </div>
              <div>
                <label className={label} htmlFor="w-stores">Number of stores</label>
                <input id="w-stores" type="number" min={1} className={field} placeholder="1" />
              </div>
              <fieldset className="sm:col-span-2">
                <legend className={label}>Channel type</legend>
                <div className="flex flex-wrap gap-2">
                  {channels.map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setChannel(c)}
                      className="chip chip-dark"
                      data-active={channel === c}
                      aria-pressed={channel === c}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="sm:col-span-2">
                <label className={label} htmlFor="w-notes">Anything else</label>
                <textarea id="w-notes" rows={3} className={`${field} resize-none`} placeholder="We run three delis in Fort Kochi and have a 4-door chilled display." />
              </div>
              <div className="sm:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-[36ch] text-[0.66rem] leading-relaxed text-milk/40">
                  Demo form — nothing is sent. GSTIN is required for trade pricing in India.
                </p>
                <button className="btn">Send application</button>
              </div>
            </form>
          )}
        </div>
      </section>

      <div className="bg-cream pad-x py-10 text-cocoa on-cream">
        <div className="shell flex flex-wrap items-center justify-between gap-4">
          <p className="text-[0.86rem] text-cocoa/65">Sending gifts rather than stocking shelves?</p>
          <Link to="/corporate" className="btn" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>
            Corporate gifting
          </Link>
        </div>
      </div>
    </>
  )
}

