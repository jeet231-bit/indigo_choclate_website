import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MaskLines, Reveal } from '../components/UI'
import { business, hasEmail, mailtoHref, whatsappHref } from '../content/business'
import { site } from '../data/site'
import { PageMeta } from '../lib/seo'
import { track } from '../lib/motion'

const topics = ['Order help', 'Corporate gifting', 'Wholesale', 'A visit', 'Something else']

export default function Contact() {
  const [topic, setTopic] = useState('Order help')
  const [sent, setSent] = useState(false)
  const hasWhats = Boolean(whatsappHref)

  return (
    <>
      <PageMeta title="Contact" description="Write to Kaaru Chocolate Works in Kochi about an order, gifting, wholesale or a visit." />

      <header className="bg-cocoa pad-x pb-16 pt-[calc(var(--header-h)+3.5rem)]">
        <div className="shell">
          <p className="eyebrow">Contact</p>
          <MaskLines
            lines={[
              <>Write to us.</>,
              <>
                We <em className="em">answer.</em>
              </>,
            ]}
            className="display mt-4 text-[clamp(2.8rem,7vw,6rem)]"
          />
          <p className="lede mt-6">
            We are a small team, so replies come from the people who actually make the chocolate. Usually within one
            working day, Monday to Saturday.
          </p>
        </div>
      </header>

      <section className="bg-cream pad-x py-16 text-cocoa on-cream md:py-20">
        <div className="shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              {hasWhats ? (
                <Reveal>
                  <p className="text-[0.66rem] uppercase tracking-[0.18em] text-cocoa/45">WhatsApp</p>
                  <a
                    href={whatsappHref!}
                    target="_blank"
                    rel="noreferrer"
                    className="link-u mt-2 inline-block text-[1.05rem] font-semibold"
                  >
                    {business.whatsapp}
                  </a>
                  <p className="mt-1 text-[0.76rem] text-cocoa/55">Fastest for order questions.</p>
                </Reveal>
              ) : null}

              <Reveal delay={0.06}>
                <p className="text-[0.66rem] uppercase tracking-[0.18em] text-cocoa/45">Email</p>
                {hasEmail ? (
                  <a href={mailtoHref!} className="link-u mt-2 inline-block text-[1.05rem] font-semibold">
                    {business.email}
                  </a>
                ) : (
                  <p className="mt-2 text-[1.05rem] font-semibold text-cocoa/80">Use the form on this page</p>
                )}
                <p className="mt-1 text-[0.76rem] text-cocoa/55">
                  {business.openingHours ?? 'We read everything, Monday to Saturday.'}
                </p>
              </Reveal>

              <Reveal delay={0.12}>
                <p className="text-[0.66rem] uppercase tracking-[0.18em] text-cocoa/45">Workshop</p>
                <address className="mt-2 text-[0.95rem] not-italic leading-relaxed text-cocoa/80">
                  {business.studioAddress ?? 'Kochi, Kerala'}
                </address>
                <p className="mt-1 text-[0.76rem] text-cocoa/55">Visits by appointment. Closed Sundays.</p>
              </Reveal>
            </div>

            {hasWhats ? (
              <a
                href={whatsappHref!}
                target="_blank"
                rel="noreferrer"
                className="btn mt-8 w-full sm:w-auto"
                style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path d="M3.5 20.5l1.3-4.1A8.5 8.5 0 1 1 8 19.4l-4.5 1.1Z" stroke="currentColor" strokeWidth="1.4" />
                  <path d="M9 8.5c.4 2 2.4 4.4 4.7 5.2.8.3 1.5-.2 1.8-.9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                Chat on WhatsApp
              </a>
            ) : (
              <a
                href="#contact-form"
                className="btn mt-8 w-full sm:w-auto"
                style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}
              >
                Write using the form
              </a>
            )}

            <div className="mt-8 overflow-hidden rounded-2xl border border-cocoa/15">
              <div
                className="relative grid h-[220px] place-items-center"
                style={{
                  background:
                    'linear-gradient(135deg, #efe4d3, #e3d3bd), repeating-linear-gradient(45deg, rgba(30,18,12,.06) 0 1px, transparent 1px 22px)',
                }}
              >
                <div className="text-center">
                  <span className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-full bg-cocoa text-cream">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11Z" stroke="currentColor" strokeWidth="1.4" />
                      <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.4" />
                    </svg>
                  </span>
                  <p className="text-[0.8rem] font-semibold text-cocoa/80">{business.studioAddress ?? 'Kochi, Kerala'}</p>
                  <p className="text-[0.7rem] text-cocoa/50">
                    {business.whatsapp ? `Call ${business.whatsapp}` : 'Write for directions'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div id="contact-form">
            {sent ? (
              <div className="rounded-2xl border border-cocoa/20 bg-cocoa/[0.04] p-7">
                <p className="display text-[1.7rem] leading-tight">Message noted.</p>
                <p className="mt-2 text-[0.86rem] leading-relaxed text-cocoa/65">
                  This preview does not send anything yet. Use{' '}
                  {hasEmail ? (
                    <a href={mailtoHref!} className="underline underline-offset-4">
                      {business.email}
                    </a>
                  ) : (
                    'the details on this page'
                  )}{' '}
                  to reach the studio directly.
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="btn mt-5"
                  style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}
                >
                  Write another
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  track('enquiry_submitted', { type: 'contact', topic })
                  setSent(true)
                }}
                className="grid gap-4 sm:grid-cols-2"
              >
                <div className="sm:col-span-2">
                  <span className="field-label">What is this about?</span>
                  <div className="flex flex-wrap gap-2">
                    {topics.map((t) => (
                      <button
                        type="button"
                        key={t}
                        className="chip"
                        data-active={topic === t}
                        aria-pressed={topic === t}
                        onClick={() => setTopic(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label htmlFor="name" className="field-label">Your name</label>
                  <input id="name" required className="field" placeholder="Full name" />
                </div>
                <div>
                  <label htmlFor="email" className="field-label">Email</label>
                  <input id="email" type="email" required className="field" placeholder="you@email.com" />
                </div>
                <div>
                  <label htmlFor="phone" className="field-label">
                    Phone <span className="normal-case tracking-normal opacity-60">(optional)</span>
                  </label>
                  <input id="phone" inputMode="tel" className="field" placeholder="+91" />
                </div>
                <div>
                  <label htmlFor="order" className="field-label">
                    Order number <span className="normal-case tracking-normal opacity-60">(optional)</span>
                  </label>
                  <input id="order" className="field" placeholder="KAA-0000" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="message" className="field-label">Message</label>
                  <textarea id="message" rows={5} required className="field resize-none" placeholder="Tell us what you need." />
                </div>
                <div className="sm:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-[38ch] text-[0.66rem] leading-relaxed text-cocoa/45">
                    We use your details only to answer you.
                  </p>
                  <button className="btn" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>
                    Send message
                  </button>
                </div>
              </form>
            )}

            <div className="mt-8 rounded-2xl bg-ganache p-6 text-cream">
              <p className="display text-[1.4rem] leading-tight">Looking for a stockist?</p>
              <p className="mt-2 text-[0.82rem] leading-relaxed text-milk/60">
                We answer trade enquiries through the wholesale desk.
              </p>
              <Link to="/wholesale" className="btn btn-outline mt-4 !min-h-[42px] !text-[0.76rem]">
                Wholesale enquiries
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
