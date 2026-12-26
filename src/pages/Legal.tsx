import { Link } from 'react-router-dom'
import { MaskLines } from '../components/UI'
import { concept } from '../data/site'
import { PageMeta } from '../lib/seo'

export default function Legal() {
  return (
    <>
      <PageMeta
        title="About this concept"
        description="Kaaru is a fictional brand and a portfolio concept. It takes no orders or payments and collects no data."
      />
      <section className="bg-cream pad-x pb-24 pt-[calc(var(--header-h)+3.5rem)] text-cocoa on-cream">
        <div className="shell max-w-[900px]">
          <p className="eyebrow !text-cocoa/60">About this site</p>
          <MaskLines
            as="h1"
            lines={[<>A concept,</>, <>not a <em className="em">shop.</em></>]}
            className="display mt-3 text-[clamp(2.4rem,6vw,4.6rem)]"
          />
          <div className="mt-8 max-w-[58ch] space-y-4 text-[0.95rem] leading-relaxed text-cocoa/75">
            <p>
              Kaaru is a fictional chocolate brand. This store was designed and built by{' '}
              <a href={concept.authorUrl} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4">
                {concept.author}
              </a>{' '}
              as a portfolio piece. The products, prices, people and places in its story are made up.
            </p>
            <p>
              Nothing is for sale. The checkout is a demo: it takes no payment and places no order, so there are no
              shipping, returns or cancellation policies.
            </p>
            <p>
              The site doesn&rsquo;t collect your details. What you type into the forms is not sent or saved. Your cart,
              including any gift note, stays in your own browser so it is still there when you come back.
            </p>
          </div>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link to="/" className="btn" style={{ background: 'var(--color-cocoa)', color: 'var(--color-cream)' }}>
              Explore the concept
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
