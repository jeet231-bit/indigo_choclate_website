import { useEffect, useState } from 'react'
import { business, BUSINESS_FIELDS } from '../content/business'
import { WALKTHROUGH_STILLS } from '../content/assets'
import { isDraft } from '../content/draft'

/**
 * Reviewer-only panel. Renders only with `?draft=1` and lists every business
 * fact and asset slot that still needs a real value. Never on the public site.
 */
export function DraftPanel() {
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(isDraft())
  }, [])

  if (!mounted) return null

  const empty = BUSINESS_FIELDS.filter((k) => business[k] === null)
  const copy = empty.filter((k) => k !== 'fssaiLicence')

  return (
    <div className="fixed bottom-4 right-4 z-[200] max-w-[320px] font-sans text-[0.7rem]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="rounded-full border border-gold/50 bg-cocoa-deep/95 px-4 py-2 text-[0.62rem] uppercase tracking-[0.16em] text-gold shadow-lg backdrop-blur"
      >
        Draft · {empty.length + WALKTHROUGH_STILLS.length} open
      </button>

      {open ? (
        <div className="mt-2 max-h-[70vh] overflow-y-auto rounded-xl border border-gold/30 bg-cocoa-deep/97 p-4 text-milk/80 shadow-2xl backdrop-blur">
          <p className="text-[0.58rem] uppercase tracking-[0.18em] text-gold">Empty business.ts</p>
          {copy.length ? (
            <ul className="mt-2 space-y-1">
              {copy.map((k) => (
                <li key={k} className="flex items-start gap-2">
                  <span className="text-gold/60">·</span>
                  <code className="text-[0.66rem] text-cream/85">{k}</code>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-milk/50">All fields set.</p>
          )}

          {business.fssaiLicence === null ? (
            <p className="mt-3 rounded border border-raspberry/50 bg-raspberry/10 p-2 text-[0.64rem] leading-relaxed text-raspberry">
              fssaiLicence is required to sell food online — the production build fails until it is set.
            </p>
          ) : null}

          <p className="mt-4 text-[0.58rem] uppercase tracking-[0.18em] text-gold">Asset slots</p>
          <ul className="mt-2 space-y-1">
            {WALKTHROUGH_STILLS.map((a) => (
              <li key={a.src} className="leading-snug">
                <code className="text-[0.62rem] text-cream/80">{a.src}</code>
                <br />
                <span className="text-milk/45">{a.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
