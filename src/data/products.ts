export type Diet = 'vegan' | 'sugar-free' | 'nut-free' | 'gluten-free' | 'vegetarian'
export type Occasion = 'everyday' | 'gifting' | 'festive' | 'corporate'

export type Product = {
  id: string
  slug: string
  sku: string
  title: string
  subtitle: string
  collection: string
  accent: string
  art: 'bar' | 'bonbons' | 'praline' | 'hamper' | 'sugarfree' | 'corporate'
  price: number
  compareAt?: number
  weight: string
  pieces?: number
  cocoa: number | null
  diet: Diet[]
  occasion: Occasion[]
  notes: string[]
  ingredients: string
  allergens: string
  shelfLife: string
  storage: string
  hsn: string
  bestseller?: boolean
  isGiftBox?: boolean
  /** Has no fixed contents: every "add to cart" becomes a link to the box builder. */
  isBuildable?: boolean
  description: string
  story: string
}

export const HSN = '1806'

export const products: Product[] = [
  {
    id: 'p1',
    slug: 'idukki-70-dark-bar',
    sku: 'KAA-SO-70-80',
    title: 'Idukki 70% Dark Bar',
    subtitle: 'Single-origin, three ingredients',
    collection: 'Single Origin',
    accent: '#C9A45C',
    art: 'bar',
    price: 480,
    weight: '80 g',
    cocoa: 70,
    diet: ['vegan', 'gluten-free', 'vegetarian'],
    occasion: ['everyday', 'gifting'],
    notes: ['Dried fig', 'Cocoa nib', 'Green cardamom'],
    ingredients:
      'Cocoa mass, cane sugar, cocoa butter. Made in a facility that also handles milk and tree nuts.',
    allergens: 'May contain traces of milk and tree nuts.',
    shelfLife: '9 months from manufacture',
    storage: 'Store at 10–18°C, away from sunlight and strong odours. Do not refrigerate.',
    hsn: '18069010',
    bestseller: true,
    description:
      'A clean, quiet bar. Cocoa from the Idukki hills, stone-ground and conched until the acidity rounds and the texture turns to silk. Snap it, let it sit on the tongue.',
    story:
      'This is the bar we started with. We still buy from the same smallholder farms in the hills of Idukki, where the beans ferment in wooden boxes before drying on mats.',
  },
  {
    id: 'p2',
    slug: 'sea-salt-caramel-bonbons',
    sku: 'KAA-SB-SSC-09',
    title: 'Sea Salt Caramel Bonbons',
    subtitle: 'Box of nine, hand-painted shells',
    collection: 'Slow Bonbons',
    accent: '#B8344F',
    art: 'bonbons',
    price: 1150,
    compareAt: 1290,
    weight: '135 g',
    pieces: 9,
    cocoa: 64,
    diet: ['vegetarian', 'gluten-free'],
    occasion: ['gifting', 'festive'],
    notes: ['Burnt caramel', 'Kerala sea salt', 'Vanilla'],
    ingredients:
      'Cocoa mass, cocoa butter, cane sugar, milk powder, cream, butter, glucose, sea salt, vanilla.',
    allergens: 'Contains milk. May contain traces of tree nuts and gluten.',
    shelfLife: '4 weeks from manufacture',
    storage: 'Keep cool at 12–18°C. Best eaten at room temperature.',
    hsn: '18063100',
    bestseller: true,
    description:
      'Nine shells, each painted by hand with a flick of coloured cocoa butter. Inside: a slow-cooked caramel finished with salt from the Vembanad backwaters.',
    story:
      'Our pastry chef Rhea spent a monsoon getting this caramel right — darker than comfortable, salted at the last moment so the crystals stay bright.',
  },
  {
    id: 'p3',
    slug: 'pistachio-praline-bar',
    sku: 'KAA-NP-PIS-80',
    title: 'Pistachio Praline Bar',
    subtitle: 'Stone-ground pistachio, milk chocolate',
    collection: 'Nut & Praline',
    accent: '#8DA35B',
    art: 'praline',
    price: 560,
    weight: '80 g',
    cocoa: 45,
    diet: ['vegetarian', 'gluten-free'],
    occasion: ['everyday', 'gifting'],
    notes: ['Roasted pistachio', 'Brown butter', 'Fleur de sel'],
    ingredients:
      'Cocoa butter, whole milk powder, cane sugar, pistachio (22%), cocoa mass, browned butter, salt.',
    allergens: 'Contains milk and pistachio. May contain other tree nuts.',
    shelfLife: '7 months from manufacture',
    storage: 'Store at 10–18°C. The praline softens above 24°C, which is normal.',
    hsn: '18063200',
    bestseller: true,
    description:
      'We grind Iranian pistachios with a little browned butter until they turn into a loose, glossy paste, then fold it into a 45% milk chocolate.',
    story:
      'A praline is only as good as its nuts. We roast in small trays and taste every batch before it goes anywhere near the melanger.',
  },
  {
    id: 'p4',
    slug: 'festive-gift-hamper',
    sku: 'KAA-GF-HAM-16',
    title: 'The Festive Hamper',
    subtitle: 'Sixteen pieces, four collections',
    collection: 'Gifting',
    accent: '#7A5468',
    art: 'hamper',
    price: 2450,
    weight: '410 g',
    pieces: 16,
    cocoa: null,
    diet: ['vegetarian'],
    occasion: ['gifting', 'festive', 'corporate'],
    notes: ['Raspberry', 'Pistachio', 'Orange zest', 'Burnt caramel'],
    ingredients:
      'Assorted chocolates. See the enclosed card for the ingredient list of each piece.',
    allergens: 'Contains milk, tree nuts and gluten. Not suitable for nut allergy.',
    shelfLife: '3 weeks from packing',
    storage: 'Keep the box closed at 12–18°C until gifting day.',
    hsn: '18069090',
    isGiftBox: true,
    bestseller: true,
    description:
      'Four small boxes nested in a kraft hamper, tied with silk ribbon. Sixteen pieces chosen from whatever is tasting best that week.',
    story:
      'Built for the walk from the office to the dinner table. Everything is packed the morning it ships, never stored assembled.',
  },
  {
    id: 'p5',
    slug: 'sugar-free-dark-bar',
    sku: 'KAA-SO-SF-80',
    title: 'Sugar-free 78% Dark Bar',
    subtitle: 'Sweetened with maltitol',
    collection: 'Single Origin',
    accent: '#C9A45C',
    art: 'sugarfree',
    price: 520,
    weight: '80 g',
    cocoa: 78,
    diet: ['vegan', 'sugar-free', 'vegetarian', 'gluten-free'],
    occasion: ['everyday'],
    notes: ['Roasted cocoa', 'Tobacco leaf', 'Dried cherry'],
    ingredients:
      'Cocoa mass, maltitol, cocoa butter, inulin. Excess consumption may have a laxative effect.',
    allergens: 'May contain traces of milk, soy and tree nuts.',
    shelfLife: '9 months from manufacture',
    storage: 'Store at 10–18°C, away from sunlight.',
    hsn: '18069010',
    description:
      'Darker and drier than our 70%, sweetened with maltitol so the cocoa does the talking. A long finish, no sugar crash.',
    story:
      'Made for the customers who kept asking. We tested eleven sweeteners; maltitol was the only one that stayed out of the way.',
  },
  {
    id: 'p6',
    slug: 'corporate-box-custom',
    sku: 'KAA-GF-COR-CUSTOM',
    title: 'Corporate Box',
    subtitle: 'Custom sleeve, ribbon and card',
    collection: 'Gifting',
    accent: '#7A5468',
    art: 'corporate',
    price: 1650,
    weight: '320 g',
    pieces: 12,
    cocoa: null,
    diet: ['vegetarian'],
    occasion: ['corporate', 'gifting'],
    notes: ['Custom blend', 'Your branding', 'Volume pricing'],
    ingredients: 'Assorted chocolates, composed to your brief. Contents vary.',
    allergens: 'Varies by assortment. Full allergen sheet supplied with every order.',
    shelfLife: '3 weeks from packing',
    storage: 'Store at 12–18°C; we schedule delivery to avoid weekend holds.',
    hsn: '18069090',
    isGiftBox: true,
    description:
      'Twelve pieces in a rigid box with a printed sleeve, foil-stamped card and ribbon in your colour. Minimum order 50 boxes.',
    story:
      'Our corporate orders are packed by the same four people who make the chocolate — no third-party line, no relabelled stock.',
  },
  {
    id: 'p7',
    slug: 'raspberry-rose-bonbons',
    sku: 'KAA-SB-RRB-06',
    title: 'Raspberry & Rose Bonbons',
    subtitle: 'Box of six, dark shells',
    collection: 'Slow Bonbons',
    accent: '#B8344F',
    art: 'bonbons',
    price: 890,
    weight: '90 g',
    pieces: 6,
    cocoa: 68,
    diet: ['vegetarian', 'gluten-free'],
    occasion: ['gifting', 'festive'],
    notes: ['Raspberry', 'Damask rose', 'Dark cocoa'],
    ingredients:
      'Cocoa mass, cocoa butter, cane sugar, raspberry purée, cream, rose water, invert sugar.',
    allergens: 'Contains milk. May contain traces of nuts and gluten.',
    shelfLife: '3 weeks from manufacture',
    storage: 'Keep cool at 12–18°C.',
    hsn: '18063100',
    description:
      'A sharp raspberry ganache, barely sweet, with a whisper of rose in the finish. Six shells in a slim drawer box.',
    story:
      'Raspberry season in Munnar is short in our world — we buy the pulp frozen at peak so the acidity stays true all year.',
  },
  {
    id: 'p8',
    slug: 'hazelnut-crunch-bar',
    sku: 'KAA-NP-HAZ-80',
    title: 'Hazelnut Crunch Bar',
    subtitle: 'Toasted hazelnut, 52% milk',
    collection: 'Nut & Praline',
    accent: '#8DA35B',
    art: 'praline',
    price: 540,
    weight: '80 g',
    cocoa: 52,
    diet: ['vegetarian'],
    occasion: ['everyday', 'gifting'],
    notes: ['Toasted hazelnut', 'Cocoa butter', 'Sea salt'],
    ingredients:
      'Cocoa butter, whole milk powder, cane sugar, hazelnut (20%), cocoa mass, salt.',
    allergens: 'Contains milk and hazelnut. May contain other tree nuts.',
    shelfLife: '7 months from manufacture',
    storage: 'Store at 10–18°C.',
    hsn: '18063200',
    description:
      'Crunchy, nutty, and a little nostalgic without being sweet. Toasted hazelnut praline with a thin crack of salt on the underside.',
    story:
      'The one we make when the day needs rescuing. A bar for a desk drawer.',
  },
  {
    id: 'p9',
    slug: 'nine-piece-custom-box',
    sku: 'KAA-GF-BLD-09',
    title: 'Build Your Own Box',
    subtitle: 'Nine pieces, your choice',
    collection: 'Gifting',
    accent: '#7A5468',
    art: 'hamper',
    price: 1250,
    weight: '190 g',
    pieces: 9,
    cocoa: null,
    diet: ['vegetarian'],
    occasion: ['gifting', 'festive', 'corporate'],
    notes: ['Choose nine', 'Personal note', 'Ribboned'],
    ingredients: 'Depends on your selection. Full allergen card enclosed.',
    allergens: 'Varies by selection. Full allergen sheet supplied with every order.',
    shelfLife: '3 weeks from packing',
    storage: 'Keep cool at 12–18°C until gifting day.',
    hsn: '18069090',
    isGiftBox: true,
    isBuildable: true,
    description:
      'Pick nine pieces from our current counter, we nest them in a magnet-close box and tie a ribbon. Add a note and we will write it by hand.',
    story: 'Our most-requested gift: a box that says exactly what the giver wanted it to say.',
  },
]

export const boxSizes = [
  { slots: 4, price: 690, label: 'Petite', note: 'A thank-you' },
  { slots: 9, price: 1250, label: 'Signature', note: 'The everyday gift' },
  { slots: 16, price: 2150, label: 'Grand', note: 'For the whole table' },
] as const

export const getProduct = (slug: string) => products.find((p) => p.slug === slug)

const NUT = /(peanut|almond|cashew|pistachio|hazelnut|walnut|pecan|macadamia|praline|\bnuts?\b)/i
const MILK = /(milk|dairy|butter|cream|ghee|whey|casein)/i
const GLUTEN = /(gluten|wheat|barley|rye|malt\b)/i
const SUGARFREE = /(sugar-free|maltitol|no added sugar)/i

/**
 * Diet badges are DERIVED from the ingredient and allergen text, never hand-set.
 * Vegan is about the recipe: no dairy among the ingredients. Cocoa butter is a
 * plant fat, and "made in a facility that also handles milk" is an allergen
 * warning (still shown on the product), not an ingredient.
 * Nut-free and gluten-free are safety claims, so any trace warning rules them out.
 */
export function dietFacts(p: Pick<Product, 'ingredients' | 'allergens'>) {
  const hay = `${p.ingredients} ${p.allergens}`
  // If the contents are not fixed we cannot make any diet claim at all.
  const unknown = /varies|depends on|assort|selection/i.test(hay)
  if (unknown) return { vegan: false, nutFree: false, glutenFree: false, sugarFree: false }
  const nuts = NUT.test(hay)
  const recipe = p.ingredients.replace(/made in a facility[^.]*\.?/gi, '').replace(/cocoa butter/gi, '')
  const declared = (p.allergens.match(/\bcontains [^.]*/gi) ?? []).join(' ')
  const milk = MILK.test(recipe) || MILK.test(declared)
  const gluten = GLUTEN.test(hay)
  return {
    vegan: !milk,
    nutFree: !nuts,
    glutenFree: !gluten,
    sugarFree: SUGARFREE.test(hay),
  }
}

/** Badges to display on a product, each with the reason it is safe to show. */
export function dietBadges(p: Pick<Product, 'ingredients' | 'allergens'>) {
  const f = dietFacts(p)
  const out: string[] = []
  if (f.vegan) out.push('Vegan')
  if (f.sugarFree) out.push('Sugar-free')
  if (f.nutFree) out.push('Nut-free')
  if (f.glutenFree) out.push('Gluten-free')
  return out
}

export const formatINR = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n)
