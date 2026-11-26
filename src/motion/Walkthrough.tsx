import { useEffect, useRef, useState } from 'react'
import { PROCESS_STEPS, stepDetails, type ProcessStep } from '../content/process'
import { WALKTHROUGH_STILLS } from '../content/assets'
import { stillDataUri } from './studioStills'
import { useMotionTier } from './useMotionTier'
import { cn } from '../lib/motion'
import { isDraft } from '../content/draft'

/**
 * Bean to bar — sticky split.
 *
 * Desktop (>=1024px): five step blocks flow down the left column (~80vh each,
 * content vertically centred) while an arch-shaped frame sticks on the right and
 * cross-fades between five stills as each block crosses the middle of the
 * viewport. No pinning, no full-screen canvas, no overlapping captions.
 *
 * Below 1024px: each step is a card, still on top, no sticky.
 */
export function Walkthrough() {
  const { tier } = useMotionTier()
  return (
    <section id="bean-to-bar" aria-labelledby="btb-heading" className="relative bg-ganache pad-x py-20 md:py-24">
      <div className="shell">
        <div className="max-w-[52ch]">
          <p className="eyebrow">The process</p>
          <h2 id="btb-heading" className="display mt-3 text-[clamp(2.1rem,4.2vw,3.4rem)] leading-[0.98] text-cream">
            From bean <em className="em">to bar</em>
          </h2>
          <p className="mt-4 text-[0.92rem] leading-relaxed text-milk/70">
            Five quiet stages, and a great deal of waiting. Nothing here is rushed for the sake of the calendar.
          </p>
        </div>

        <div className="mt-12 lg:mt-16 lg:grid lg:grid-cols-[45fr_55fr] lg:items-stretch lg:gap-14 xl:gap-20">
          <StickyWalkthrough lite={tier !== 'full'} />
        </div>

        {isDraft() ? (
          <p className="mt-10 text-[0.6rem] uppercase tracking-[0.16em] text-milk/30">
            Draft: stills from {WALKTHROUGH_STILLS.length} asset slots (see ?draft=1 panel)
          </p>
        ) : null}
      </div>
    </section>
  )
}

/* ---------------- desktop: sticky split ---------------- */

function StickyWalkthrough({ lite }: { lite: boolean }) {
  const reduce = useMotionTier().reduce
  const [active, setActive] = useState(0)
  const blockRefs = useRef<(HTMLLIElement | null)[]>([])
  const ambient = !lite && !reduce

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!window.matchMedia('(min-width: 1024px)').matches) return
    const nodes = blockRefs.current.filter((n): n is HTMLLIElement => Boolean(n))
    if (!nodes.length) return
    const seen = new Map<Element, number>()
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target, e.intersectionRatio))
        let best = 0
        let bestRatio = -1
        nodes.forEach((n, i) => {
          const r = seen.get(n) ?? 0
          if (r > bestRatio) {
            bestRatio = r
            best = i
          }
        })
        if (bestRatio > 0) setActive(best)
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] },
    )
    nodes.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])

  return (
    <>
      {/* LEFT — step blocks */}
      <ol className="hidden lg:block">
        {PROCESS_STEPS.map((step, i) => (
          <li
            key={step.n}
            ref={(el) => {
              blockRefs.current[i] = el
            }}
            className="flex min-h-[80vh] flex-col justify-center py-10"
          >
            <StepCopy step={step} active={active === i} large />
          </li>
        ))}
      </ol>

      {/* RIGHT — sticky arch frame */}
      <div className="hidden lg:block">
        <div
          className="sticky"
          style={{ top: 'calc(var(--header-h) + 6vh)' }}
        >
          <div className="relative">
            <div className="arch relative aspect-[3/4] overflow-hidden bg-cocoa-deep" style={{ height: '70svh' }}>
              {PROCESS_STEPS.map((step, i) => (
                <div
                  key={step.n}
                  className="absolute inset-0"
                  style={{
                    opacity: active === i ? 1 : 0,
                    transition: reduce ? 'none' : 'opacity 500ms var(--ease-out-expo)',
                    zIndex: active === i ? 2 : 1,
                  }}
                  aria-hidden={active !== i}
                >
                  <img
                    src={stillDataUri(step.still, 900, 1200)}
                    alt={WALKTHROUGH_STILLS[step.still]?.label ?? ''}
                    className={cn('h-full w-full object-cover', ambient && active === i && 'still-drift')}
                    loading="lazy"
                    draggable={false}
                  />
                  <div
                    className="absolute inset-0"
                    style={{ background: 'linear-gradient(180deg, rgba(15,8,5,.10) 0%, rgba(15,8,5,0) 45%, rgba(15,8,5,.38) 100%)' }}
                  />
                </div>
              ))}

              {/* slim 5-tick indicator along the inner (left) edge of the arch */}
              <ol className="absolute left-5 top-1/2 z-[3] flex -translate-y-1/2 flex-col gap-3" aria-hidden>
                {PROCESS_STEPS.map((s, i) => (
                  <li
                    key={s.n}
                    className="h-px transition-all duration-500"
                    style={{
                      width: active === i ? 26 : 14,
                      background: active === i ? '#e5c68e' : 'rgba(246,237,225,.34)',
                    }}
                  />
                ))}
              </ol>

              <div className="absolute inset-x-0 bottom-0 z-[3] flex items-baseline justify-between p-6">
                <p className="text-[0.6rem] uppercase tracking-[0.2em] text-cream/75">{PROCESS_STEPS[active].caption}</p>
                <p className="tnum text-[0.62rem] tracking-[0.18em] text-cream/55" aria-live="polite">
                  {PROCESS_STEPS[active].n}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* < 1024 — cards */}
      <Cards reduce={reduce} />
    </>
  )
}

/* ---------------- mobile: cards ---------------- */

function Cards({ reduce }: { reduce: boolean }) {
  return (
    <ol className="space-y-14 lg:hidden">
      {PROCESS_STEPS.map((step, i) => (
        <li key={step.n}>
          <div className="arch aspect-[4/5] w-full overflow-hidden bg-cocoa-deep">
            <img
              src={stillDataUri(step.still, 800, 1000)}
              alt={WALKTHROUGH_STILLS[step.still]?.label ?? ''}
              className="h-full w-full object-cover"
              loading="lazy"
              draggable={false}
            />
          </div>
          <div className="mt-5">
            <StepCopy step={step} active reduce={reduce} />
          </div>
        </li>
      ))}
    </ol>
  )
}

/* ---------------- shared copy block ---------------- */

function StepCopy({
  step,
  active,
  large = false,
  reduce = false,
}: {
  step: ProcessStep
  active: boolean
  large?: boolean
  reduce?: boolean
}) {
  const details = stepDetails(step)
  return (
    <div
      style={
        large
          ? {
              opacity: active ? 1 : 0.34,
              transform: active || reduce ? 'none' : 'translateY(10px)',
              transition: reduce ? 'none' : 'opacity .55s var(--ease-out-expo), transform .7s var(--ease-out-expo)',
            }
          : undefined
      }
    >
      <span
        className={cn(
          'block font-[Fraunces_Variable,Georgia,serif] font-light leading-none text-transparent',
          large ? 'text-[9rem]' : 'text-[3.4rem]',
        )}
        style={{ WebkitTextStroke: '1px rgba(201,164,92,0.62)', letterSpacing: '-0.03em' }}
        aria-hidden
      >
        {step.n}
      </span>
      <h3
        className={cn(
          'display mt-4 leading-[1.02] text-cream',
          large ? 'text-[clamp(1.7rem,2.5vw,2.3rem)]' : 'text-[1.55rem]',
        )}
      >
        {step.title}
      </h3>
      <p className="mt-2 text-[0.66rem] uppercase tracking-[0.18em] text-gold/75">{step.caption}</p>
      <p className="mt-3 max-w-[42ch] text-[0.94rem] leading-relaxed text-milk/76">{step.body}</p>
      {details.length ? (
        <p className="mt-3 text-[0.74rem] tracking-[0.02em] text-milk/45">{details.join(' · ')}</p>
      ) : null}
    </div>
  )
}
