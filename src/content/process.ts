/**
 * The five stops of the bean-to-bar walkthrough.
 *
 * Visible copy is final and deliberately free of figures. Exact numbers live
 * below as optional fields with `verified: false` — a number is only ever
 * rendered when its `verified` flag is flipped to `true` once the owner
 * confirms it.
 */

export type VerifiedNumber = {
  value: number
  unit: string
  verified: boolean
}

export type ProcessStep = {
  n: string
  title: string
  caption: string
  body: string
  /** Index into WALKTHROUGH_STILLS in content/assets.ts */
  still: number
  numbers: {
    fermentationDays?: VerifiedNumber
    turningIntervalHours?: VerifiedNumber
    concheHours?: VerifiedNumber
    roomTemperatureC?: VerifiedNumber
  }
}

const unverified = (value: number, unit: string): VerifiedNumber => ({ value, unit, verified: false })

export const PROCESS_STEPS: ProcessStep[] = [
  {
    n: '01',
    title: 'The bean',
    caption: 'Idukki, Kerala',
    body: 'We buy cocoa directly from growers in the hills of Idukki.',
    still: 0,
    numbers: {},
  },
  {
    n: '02',
    title: 'Ferment & dry',
    caption: 'Wooden boxes, then the sun',
    body: "The beans ferment in wooden boxes and dry slowly on mats until they're ready to roast.",
    still: 1,
    numbers: {
      fermentationDays: unverified(6, 'days'),
      turningIntervalHours: unverified(48, 'hours'),
    },
  },
  {
    n: '03',
    title: 'Roast & crack',
    caption: 'Drum roaster',
    body: "Gentle roasting brings out the bean's own fruit. Then we crack and winnow, separating the nib from the husk.",
    still: 2,
    numbers: {},
  },
  {
    n: '04',
    title: 'The long conche',
    caption: 'Stone melanger',
    body: 'Nib and sugar turn under granite for days, until the texture is silk and the sharp edges have gone.',
    still: 3,
    numbers: {
      concheHours: unverified(72, 'hours'),
    },
  },
  {
    n: '05',
    title: 'Temper & finish',
    caption: 'By hand',
    body: 'Each bar is tempered on marble, then wrapped and finished by the person who made it.',
    still: 4,
    numbers: {
      roomTemperatureC: unverified(18, '°C'),
    },
  },
]

/** Render a confirmed number only; returns null while `verified` is false. */
export function confirmed(n?: VerifiedNumber): string | null {
  return n && n.verified ? `${n.value} ${n.unit}` : null
}

/** The visible detail line for a step, if any number has been verified. */
export function stepDetails(step: ProcessStep): string[] {
  return Object.values(step.numbers)
    .map((n) => confirmed(n))
    .filter((v): v is string => Boolean(v))
}

/** Sentence used wherever sourcing copy is needed and business.sourcingDetails is null. */
export const SOURCING_SENTENCE = PROCESS_STEPS[0].body
