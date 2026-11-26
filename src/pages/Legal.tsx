import { Link, useParams } from 'react-router-dom'
import { MaskLines } from '../components/UI'
import { site } from '../data/site'
import { PageMeta } from '../lib/seo'

type Doc = { title: string; intro: string; sections: { h: string; body: string[] }[] }

const docs: Record<string, Doc> = {
  privacy: {
    title: 'Privacy policy',
    intro:
      'This policy explains what we collect when you shop with us, why we need it, and how long we keep it.',
    sections: [
      {
        h: 'What we collect',
        body: [
          'Your name, delivery address, email and phone number when you place an order. Payment information is handled by our payment gateway and never stored by us.',
          'Basic analytics about how the site is used, in aggregate. We do not build advertising profiles of individual customers.',
        ],
      },
      {
        h: 'Why we need it',
        body: [
          'To pack and deliver your order, to send delivery updates, to answer your questions, and where required by law, to keep records for tax and food-safety purposes.',
        ],
      },
      {
        h: 'Who we share it with',
        body: [
          'Our courier partners (name, address, phone), our payment gateway, and our email provider. We do not sell your data, ever.',
        ],
      },
      {
        h: 'How long we keep it',
        body: [
          'Order records for eight years as required by Indian tax law. Marketing consent until you unsubscribe. Support emails for two years.',
        ],
      },
      {
        h: 'Your rights',
        body: [
          `Write to us through the contact page to ask for a copy of your data, to correct it, or to have it deleted where we are not required to keep it. We reply within 30 days.`,
        ],
      },
    ],
  },
  terms: {
    title: 'Terms of service',
    intro: 'The rules for using this website and buying from us.',
    sections: [
      {
        h: 'Buying from us',
        body: [
          'Prices are in Indian rupees and include GST at 18%. An order is confirmed when payment is received (or, for cash on delivery, when we confirm it by phone).',
          'We may decline an order if a product is unavailable, if the delivery address is outside our serviceable pincodes, or if we cannot verify the details.',
        ],
      },
      {
        h: 'Product information',
        body: [
          'We describe cocoa percentages, weights and allergens as accurately as we can. Handmade products vary slightly in weight and appearance; the declared net weight is a minimum.',
          'Our products are made in a facility that also handles milk, tree nuts and gluten. If you have a severe allergy, please contact us before ordering.',
        ],
      },
      {
        h: 'Intellectual property',
        body: ['All text, images, illustrations and marks on this site belong to us and may not be reused without permission.'],
      },
      {
        h: 'Governing law',
        body: ['These terms are governed by Indian law. Disputes are subject to the jurisdiction of the courts in Kochi, Kerala.'],
      },
    ],
  },
  shipping: {
    title: 'Shipping policy',
    intro: 'How your chocolate travels, and when it will arrive.',
    sections: [
      {
        h: 'Zones and timing',
        body: [
          'Kerala and South India: 1–2 working days. Maharashtra, Goa, Karnataka: 2–4 days. Delhi NCR, Gujarat, West: 3–5 days. North-East and remote pincodes: 4–7 days.',
          `Orders above ₹${site.freeShippingThreshold} ship free. Below that, a flat ₹99 applies.`,
        ],
      },
      {
        h: 'Heat-safe packing',
        body: [
          'Every shipment between March and October travels in an insulated liner with a reusable cool pack. We pause dispatch to pincodes forecast above 38°C and email you with a new date.',
        ],
      },
      {
        h: 'Dispatch days',
        body: [
          'We pack Monday to Thursday so nothing sits in a warehouse over a weekend. Orders placed after 11am on Thursday are packed the following Monday.',
        ],
      },
      {
        h: 'If something goes wrong',
        body: [
          'If your parcel arrives damaged or melted beyond eating, send us a photo within 48 hours and we will replace or refund it. See returns and refunds.',
        ],
      },
    ],
  },
  returns: {
    title: 'Returns & refunds',
    intro: 'Chocolate is a perishable food, which limits what we can accept back. Here is exactly how we handle it.',
    sections: [
      {
        h: 'Because it is food',
        body: [
          'We cannot accept returns of chocolate once it has been delivered, for hygiene and food-safety reasons. This includes boxes you no longer want and gifts the recipient did not like.',
        ],
      },
      {
        h: 'When we do make it right',
        body: [
          'If the order is wrong, damaged, melted beyond eating, or missing an item, tell us within 48 hours with a photo. We will send a replacement or refund the affected items in full — your choice.',
          'Refunds go back to the original payment method within 5–7 working days. Cash-on-delivery orders are refunded by UPI or bank transfer.',
        ],
      },
      {
        h: 'Allergen mistakes',
        body: [
          'If you receive a product containing an allergen we did not declare, contact us immediately and do not consume it. We treat this as a serious incident and will investigate.',
        ],
      },
    ],
  },
  cancellation: {
    title: 'Cancellation policy',
    intro: 'Plans change. Here is the window for changing yours.',
    sections: [
      {
        h: 'Before dispatch',
        body: [
          'You can cancel free of charge any time before your order is packed — usually within 24 hours of ordering. Email or WhatsApp us with your order number.',
        ],
      },
      {
        h: 'After dispatch',
        body: [
          'Once a parcel is with the courier it cannot be recalled, and because chocolate is perishable it cannot be returned. If you no longer want it, please accept the delivery and pass it on — or contact us and we will do what we reasonably can.',
        ],
      },
      {
        h: 'Custom and corporate orders',
        body: [
          'Custom-printed sleeves, personalised boxes and corporate orders cannot be cancelled once artwork is approved and printing has begun. A deposit may be non-refundable at that stage.',
        ],
      },
    ],
  },
}

export default function Legal() {
  const { doc = 'privacy' } = useParams()
  const d = docs[doc]
  if (!d) {
    return (
      <div className="grid min-h-[70vh] place-items-center bg-cream text-cocoa">
        <div className="text-center">
          <p className="display text-[2rem]">That page does not exist.</p>
          <Link to="/" className="btn mt-4" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>
            Home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <PageMeta title={d.title} description={d.intro} />
      <header className="bg-cream pad-x pb-10 pt-[calc(var(--header-h)+3.5rem)] text-cocoa on-cream">
        <div className="shell max-w-[900px]">
          <p className="eyebrow !text-cocoa/50">Legal</p>
          <MaskLines lines={[d.title]} className="display mt-3 text-[clamp(2.4rem,6vw,4.6rem)]" />
          <p className="mt-4 max-w-[58ch] text-[0.9rem] leading-relaxed text-cocoa/65">{d.intro}</p>
          <p className="mt-3 text-[0.7rem] text-cocoa/40">Last updated: November 2026</p>
        </div>
      </header>
      <section className="bg-cream pad-x pb-24 text-cocoa on-cream">
        <div className="shell max-w-[760px]">
          <div className="border-t border-cocoa/14">
            {d.sections.map((s, i) => (
              <section key={s.h} className="border-b border-cocoa/14 py-7">
                <div className="flex gap-5">
                  <span className="tnum shrink-0 pt-1 text-[0.68rem] text-cocoa/35">0{i + 1}</span>
                  <div>
                    <h2 className="display text-[1.4rem] leading-tight">{s.h}</h2>
                    <div className="mt-3 space-y-3">
                      {s.body.map((b, j) => (
                        <p key={j} className="text-[0.88rem] leading-relaxed text-cocoa/70">
                          {b}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            {Object.entries(docs)
              .filter(([k]) => k !== doc)
              .map(([k, v]) => (
                <Link key={k} to={`/legal/${k}`} className="chip">
                  {v.title}
                </Link>
              ))}
          </div>
          <p className="mt-8 text-[0.78rem] leading-relaxed text-cocoa/45">
            Questions about this policy?{' '}
            <Link to="/contact" className="underline underline-offset-4">
              Write to the studio
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  )
}
