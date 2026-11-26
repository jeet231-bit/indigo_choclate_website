/**
 * Fails the production build unless the site is allowed to ship.
 *
 * Selling packaged food online in India requires the FSSAI licence number to be
 * displayed on the site. Two ways to pass:
 *
 *   releaseChannel: 'live'    → business.fssaiLicence must be set.
 *   releaseChannel: 'preview' → design review only, licence hidden, no real
 *                               orders possible (checkout is a mock flow).
 *
 * 'preview' is not a loophole for a live shop: flip releaseChannel to 'live' in
 * src/content/business.ts before taking orders.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const file = resolve(process.cwd(), 'src/content/business.ts')

function readSource() {
  try {
    return readFileSync(file, 'utf8')
  } catch {
    return ''
  }
}

const src = readSource()

function field(name) {
  const start = src.indexOf('export const business')
  if (start === -1) return undefined
  const body = src.slice(start)
  const m = body.match(new RegExp(`\\n\\s+${name}:\\s*([^\\n]+)`))
  if (!m) return undefined
  return m[1].replace(/,$/, '').trim()
}

function channel() {
  // Only the exported value, not the type declaration on line ~11.
  const start = src.indexOf('export const releaseChannel')
  const body = start === -1 ? src : src.slice(start)
  const m = body.match(/releaseChannel:[^=]*=\s*'([^']+)'/)
  return m ? m[1] : 'live'
}

const qaOverride = process.env.KAARU_ALLOW_UNLICENSED_BUILD === '1'
const mode = channel()
const raw = field('fssaiLicence')
const hasLicence = raw !== undefined && raw !== 'null' && raw !== "''" && raw !== '""'

if (hasLicence) {
  console.log('[compliance] FSSAI licence present.')
  process.exit(0)
}

if (qaOverride) {
  console.warn('[compliance] QA build without an FSSAI licence (KAARU_ALLOW_UNLICENSED_BUILD=1)')
  process.exit(0)
}

if (mode === 'preview') {
  console.log(
    '[compliance] releaseChannel "preview": shipping a design-review build with the FSSAI licence hidden.\n' +
      '             Checkout is a mock flow, so no orders can be placed. Set releaseChannel to\n' +
      '             "live" and add business.fssaiLicence before selling.',
  )
  process.exit(0)
}

console.error(
  [
    '',
    '  ✖ Production build blocked: FSSAI licence number is not set.',
    '',
    '    releaseChannel is "live", so the storefront is expected to take orders.',
    '    Set business.fssaiLicence in src/content/business.ts.',
    '',
    '    For a design-review build instead, set releaseChannel to "preview".',
    '',
  ].join('\n'),
)
process.exit(1)
