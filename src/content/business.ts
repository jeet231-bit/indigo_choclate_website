/**
 * Every fact about the business lives here and is nullable.
 *
 * `null` means "not confirmed yet". The public site renders nothing for a null
 * field and the surrounding sentence is written so it still reads naturally.
 * Only set a field once the owner has confirmed it — never invent a value.
 */
export type Business = {
  foundingYear: string | null
  founderName: string | null
  founderStory: string | null
  sourcingDetails: string | null
  studioAddress: string | null
  email: string | null
  whatsapp: string | null
  openingHours: string | null
  gstin: string | null
  fssaiLicence: string | null
  registeredName: string | null
  firstOrderOffer: string | null
  batchLabel: string | null
  conchingTime: string | null
}

export const business: Business = {
  foundingYear: null,
  founderName: null,
  founderStory: null,
  sourcingDetails: null,
  studioAddress: null,
  email: null,
  whatsapp: null,
  openingHours: null,
  gstin: null,
  fssaiLicence: null,
  registeredName: null,
  firstOrderOffer: null,
  batchLabel: null,
  conchingTime: null,
}

/** Field list used by the ?draft=1 panel. */
export const BUSINESS_FIELDS: (keyof Business)[] = [
  'foundingYear',
  'founderName',
  'founderStory',
  'sourcingDetails',
  'studioAddress',
  'email',
  'whatsapp',
  'openingHours',
  'gstin',
  'fssaiLicence',
  'registeredName',
  'firstOrderOffer',
  'batchLabel',
  'conchingTime',
]

export const emptyBusinessFields = (): (keyof Business)[] =>
  BUSINESS_FIELDS.filter((k) => business[k] === null)

/**
 * Release channel.
 *
 * 'preview' — design review only. No licence on file, so the site must not take
 *             real orders. The build is allowed, the licence stays hidden, and
 *             a loud console error fires on every page load.
 * 'live'    — a real storefront. Requires business.fssaiLicence; the build fails
 *             without it.
 *
 * Flip this to 'live' once the licence number is in place.
 */
export const releaseChannel: 'preview' | 'live' = 'preview'

export const isPreview = releaseChannel === 'preview'

/* ---------------- derived helpers ---------------- */


/** Digits only, so the WhatsApp banner link is always valid when set. */
const normalisePhone = (v: string | null) => (v ? v.replace(/[^\d]/g, '') : '')

export const hasWhatsApp = normalisePhone(business.whatsapp).length >= 10
export const whatsappHref = hasWhatsApp ? `https://wa.me/${normalisePhone(business.whatsapp)}` : null

export const hasEmail = Boolean(business.email && business.email.includes('@'))
export const mailtoHref = hasEmail ? `mailto:${business.email}` : null

/** "Kochi, Kerala" until a founding year exists. */
export const originsLine = business.foundingYear ? `Kochi, Kerala · est. ${business.foundingYear}` : 'Kochi, Kerala'

/** FSSAI is legally required to sell food online. Shout while it is missing. */
export const fssaiMissing = business.fssaiLicence === null

let fssaiWarned = false
export function warnIfMissingFssai() {
  if (!fssaiMissing || fssaiWarned || typeof window === 'undefined') return
  fssaiWarned = true
  // eslint-disable-next-line no-console
  console.error(
    '%c[compliance] FSSAI licence number is not set.',
    'background:#8b1a1a;color:#fff;padding:4px 8px;font-weight:700;border-radius:4px',
    '\nKaaru cannot legally sell food online in India without a valid FSSAI licence displayed on the site.',
    '\nSet business.fssaiLicence in src/content/business.ts. The production build fails until it is set.',
  )
}
