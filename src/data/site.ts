/**
 * BRAND CONTENT.
 *
 * Facts that must be confirmed by the owner live in `content/business.ts` and
 * arrive here as `null` until set. Editorial copy can be edited freely. Nothing
 * in this file is ever shown as a bracket, a placeholder or an invented value.
 */
import { business, originsLine } from '../content/business'

/** This is a portfolio concept, not a business. The line runs above the header on every page. */
export const concept = {
  author: 'Jeet Panchaal',
  authorUrl: 'https://jeet-panchaal-portfolio.web.app',
  description:
    'Kaaru: a concept online store for a fictional small-batch chocolate brand, designed and built by Jeet Panchaal.',
} as const

export const site = {
  name: 'Kaaru',
  monogram: 'K',
  tagline: 'Chocolate, made unhurried.',
  /** H1 subline. Conching time is appended only once it is confirmed. */
  shortPitch: `Single-origin cocoa from Idukki, Kerala, finished by hand in small batches.`,
  origin: 'Idukki, Kerala',
  legalName: business.registeredName,
  founded: business.foundingYear,
  founder: business.founderName,
  email: business.email,
  whatsappDisplay: business.whatsapp,
  addressLine: business.studioAddress,
  fssai: business.fssaiLicence,
  gstin: business.gstin,
  hours: business.openingHours,
  originsLine,
  freeShippingThreshold: 1499,
  gstRate: 0.18,
  corporateMoq: 50,
} as const

export { hasEmail, mailtoHref, hasWhatsApp, whatsappHref } from '../content/business'

export const collections = [
  {
    slug: 'single-origin',
    name: 'Single Origin',
    kicker: 'Idukki, Kerala',
    accent: '#C9A45C',
    blurb: 'Two ingredients, ground slow. The clearest reading of the bean.',
  },
  {
    slug: 'slow-bonbons',
    name: 'Slow Bonbons',
    kicker: 'Hand-painted shells',
    accent: '#B8344F',
    blurb: 'Raspberry, sea salt, burnt caramel. Painted one shell at a time.',
  },
  {
    slug: 'nut-praline',
    name: 'Nut & Praline',
    kicker: 'Pistachio, hazelnut',
    accent: '#8DA35B',
    blurb: 'Stone-ground praline folded into milk chocolate, finished with a crack of salt.',
  },
  {
    slug: 'gifting',
    name: 'Gifting',
    kicker: 'Boxed and ribboned',
    accent: '#7A5468',
    blurb: 'Hampers assembled to order, tied with silk ribbon, sent with a handwritten note.',
  },
] as const

/** Verified facts only. `value` strings are rendered as-is. */
export const facts = [
  { value: 2, label: 'ingredients in the 70% bar' },
  { value: 5, label: 'stages, bean to bar' },
  { value: 40, label: 'bars per hand-finished batch' },
] as const

export const copyrightLine = `© ${new Date().getFullYear()} Jeet Panchaal · Kaaru is a concept store`
