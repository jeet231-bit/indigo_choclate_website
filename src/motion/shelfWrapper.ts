import type { Product } from '../data/products'
import { WRAPPERS } from '../content/assets'

/**
 * Product face artwork — ONE generator for the 3D shelf and the 2D studio
 * images on product cards, so both always match.
 *
 *  - Bars (bar / sugarfree / praline): a cream wrapper, portrait 1 : 1.38,
 *    gold foil spine, KAARU wordmark, product name, cocoa %.
 *  - Boxes (bonbons / hamper): the front of a closed box in the collection's
 *    muted colour, lid band on top, gold ribbon off to the right so it never
 *    crosses the text. Landscape 1.3 : 1.
 *  - Corporate: a plain cocoa sleeve with a debossed "Your logo" plate.
 *
 * Palette: cocoa, ganache, cream, gold + the collection's muted accent only.
 */

export const INK = '#2a1a12'
export const CREAM = '#f6ede1'
export const GOLD = '#c9a45c'

export const BAR_ASPECT = 1 / 1.38
export const BOX_ASPECT = 1.3

export const isBoxArt = (p: Pick<Product, 'art'>) => p.art === 'bonbons' || p.art === 'hamper' || p.art === 'corporate'
export const faceAspect = (p: Pick<Product, 'art'>) => (isBoxArt(p) ? BOX_ASPECT : BAR_ASPECT)

/* ---------- colour helpers ---------- */
function hexToRgb(hex: string) {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const
}
/** Mix `a` toward `b` by t (0 → a, 1 → b). */
export function mix(a: string, b: string, t: number) {
  const A = hexToRgb(a)
  const B = hexToRgb(b)
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * t))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}
/** The collection accent, muted toward cocoa so it sits in the palette. */
export const mutedAccent = (accent: string) => mix(accent, INK, 0.38)

function goldGradient(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1)
  g.addColorStop(0, '#f2d9a6')
  g.addColorStop(0.38, GOLD)
  g.addColorStop(0.7, '#e6c78e')
  g.addColorStop(1, '#a9863f')
  return g
}

/** Word-wrap `text` into lines no wider than maxW. */
function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const out: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxW && line) {
      out.push(line)
      line = word
    } else line = test
  }
  if (line) out.push(line)
  return out
}

/** Shrink font size until every line fits within maxW and maxLines. */
function fitTitle(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  startPx: number,
  maxLines: number,
  weight = 600,
) {
  let px = startPx
  let lines: string[] = []
  for (let i = 0; i < 12; i++) {
    ctx.font = `${weight} ${px}px "Fraunces Variable", Georgia, serif`
    lines = wrapLines(ctx, text, maxW)
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width))
    if (lines.length <= maxLines && widest <= maxW) break
    px = Math.round(px * 0.9)
  }
  return { px, lines }
}

/* ---------- bars ---------- */
function drawBarFace(ctx: CanvasRenderingContext2D, product: Product, w: number, h: number) {
  const base = ctx.createLinearGradient(0, 0, w, h)
  base.addColorStop(0, '#f8f0e4')
  base.addColorStop(0.55, '#f1e4d1')
  base.addColorStop(1, '#e6d4bc')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)

  // collection wash, top right
  const wash = ctx.createRadialGradient(w * 0.85, h * 0.12, 0, w * 0.85, h * 0.12, w * 0.9)
  wash.addColorStop(0, `${product.accent}30`)
  wash.addColorStop(1, '#00000000')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, w, h)

  // gold foil spine
  ctx.fillStyle = goldGradient(ctx, 0, 0, w * 0.18, h)
  ctx.fillRect(0, 0, w * 0.15, h)

  // hairline frame
  ctx.strokeStyle = 'rgba(42,26,18,0.28)'
  ctx.lineWidth = Math.max(2, w * 0.003)
  ctx.strokeRect(w * 0.2, h * 0.06, w * 0.74, h * 0.88)

  const x = w * 0.25
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'

  ctx.fillStyle = INK
  ctx.font = `600 ${Math.round(w * 0.068)}px "Fraunces Variable", Georgia, serif`
  ctx.fillText('KAARU', x, h * 0.165)

  ctx.font = `600 ${Math.round(w * 0.028)}px "Manrope Variable", system-ui, sans-serif`
  ctx.fillStyle = 'rgba(42,26,18,0.72)'
  ctx.fillText(product.collection.toUpperCase(), x, h * 0.21)

  // product name — fitted so it never runs past the frame
  const { px, lines } = fitTitle(ctx, product.title, w * 0.64, Math.round(w * 0.102), 3)
  ctx.fillStyle = INK
  ctx.font = `600 ${px}px "Fraunces Variable", Georgia, serif`
  lines.forEach((l, i) => ctx.fillText(l, x, h * 0.33 + i * px * 1.1))

  if (product.cocoa != null) {
    ctx.fillStyle = INK
    ctx.font = `400 ${Math.round(w * 0.22)}px "Fraunces Variable", Georgia, serif`
    ctx.fillText(`${product.cocoa}%`, w * 0.24, h * 0.72)
    ctx.font = `600 ${Math.round(w * 0.032)}px "Manrope Variable", system-ui, sans-serif`
    ctx.fillStyle = 'rgba(42,26,18,0.75)'
    ctx.fillText('COCOA', x, h * 0.765)
  }

  ctx.font = `600 ${Math.round(w * 0.034)}px "Manrope Variable", system-ui, sans-serif`
  ctx.fillStyle = INK
  ctx.fillText(product.notes.slice(0, 2).join(' · '), x, h * 0.83)
  ctx.fillStyle = 'rgba(42,26,18,0.72)'
  ctx.fillText(product.weight, x, h * 0.875)

  ctx.fillStyle = 'rgba(42,26,18,0.45)'
  ctx.font = `600 ${Math.round(w * 0.022)}px "Manrope Variable", system-ui, sans-serif`
  ctx.fillText('KAARU CHOCOLATE WORKS · KOCHI', x, h * 0.92)
}

/* ---------- boxes ---------- */
export const LID_FRAC = 0.2 // lid band height as a fraction of the face height
export const RIBBON_X = 0.79 // ribbon centre, fraction of face width
const RIBBON_W = 0.075

export function boxColour(product: Product) {
  return product.art === 'corporate' ? '#2b1a10' : mutedAccent(product.accent)
}

function drawRibbon(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const cx = w * RIBBON_X
  const rw = w * RIBBON_W
  ctx.fillStyle = goldGradient(ctx, cx - rw / 2, 0, cx + rw / 2, h * 0.3)
  ctx.fillRect(cx - rw / 2, 0, rw, h)
  ctx.fillStyle = 'rgba(42,26,18,0.25)'
  ctx.fillRect(cx - rw / 2, 0, w * 0.004, h)
  ctx.fillRect(cx + rw / 2 - w * 0.004, 0, w * 0.004, h)

  // bow on the lid band
  const by = h * LID_FRAC * 0.55
  ctx.save()
  ctx.fillStyle = goldGradient(ctx, cx - w * 0.1, by - h * 0.08, cx + w * 0.1, by + h * 0.08)
  for (const dir of [-1, 1]) {
    ctx.beginPath()
    ctx.ellipse(cx + dir * w * 0.055, by, w * 0.058, h * 0.055, dir * -0.35, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = 'rgba(42,26,18,0.28)'
  for (const dir of [-1, 1]) {
    ctx.beginPath()
    ctx.ellipse(cx + dir * w * 0.05, by, w * 0.026, h * 0.022, dir * -0.35, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = goldGradient(ctx, cx - w * 0.02, by - h * 0.03, cx + w * 0.02, by + h * 0.03)
  ctx.beginPath()
  ctx.ellipse(cx, by, w * 0.022, h * 0.036, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawBoxFace(ctx: CanvasRenderingContext2D, product: Product, w: number, h: number) {
  const col = boxColour(product)
  const corporate = product.art === 'corporate'
  const lidH = h * LID_FRAC

  // body
  const body = ctx.createLinearGradient(0, lidH, w * 0.4, h)
  body.addColorStop(0, col)
  body.addColorStop(1, mix(corporate ? '#2b1a10' : product.accent, INK, corporate ? 0.35 : 0.62))
  ctx.fillStyle = body
  ctx.fillRect(0, 0, w, h)

  // lid band: a touch lighter, with a highlight and a shadow line under it
  const lid = ctx.createLinearGradient(0, 0, 0, lidH)
  lid.addColorStop(0, mix(corporate ? '#4a2d1a' : product.accent, INK, corporate ? 0.1 : 0.3))
  lid.addColorStop(1, col)
  ctx.fillStyle = lid
  ctx.fillRect(0, 0, w, lidH)
  ctx.fillStyle = 'rgba(255,240,214,0.16)'
  ctx.fillRect(0, 0, w, h * 0.012)
  ctx.fillStyle = 'rgba(0,0,0,0.32)'
  ctx.fillRect(0, lidH, w, h * 0.014)

  // fine gold hairline on the body
  ctx.strokeStyle = 'rgba(201,164,92,0.5)'
  ctx.lineWidth = Math.max(2, w * 0.0025)
  ctx.strokeRect(w * 0.04, lidH + h * 0.06, w * 0.92, h - lidH - h * 0.11)

  const x = w * 0.09
  const maxW = w * (RIBBON_X - RIBBON_W / 2 - 0.09 - 0.05) // keep clear of the ribbon
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'

  if (corporate) {
    // debossed logo plate: darker inset + light lower edge
    const px = x
    const py = lidH + h * 0.2
    const pw = maxW
    const ph = h * 0.34
    ctx.fillStyle = 'rgba(0,0,0,0.28)'
    ctx.fillRect(px, py, pw, ph)
    ctx.fillStyle = 'rgba(255,236,206,0.08)'
    ctx.fillRect(px, py + ph - h * 0.008, pw, h * 0.008)
    ctx.fillRect(px + pw - w * 0.004, py, w * 0.004, ph)
    ctx.fillStyle = 'rgba(0,0,0,0.35)'
    ctx.fillRect(px, py, pw, h * 0.008)

    ctx.textAlign = 'center'
    ctx.fillStyle = 'rgba(232,214,194,0.62)'
    ctx.font = `600 ${Math.round(w * 0.052)}px "Fraunces Variable", Georgia, serif`
    ;(ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${Math.round(w * 0.012)}px`
    ctx.fillText('YOUR LOGO', px + pw / 2, py + ph / 2 + w * 0.018)
    ;(ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '0px'

    ctx.textAlign = 'left'
    ctx.fillStyle = 'rgba(201,164,92,0.85)'
    ctx.font = `600 ${Math.round(w * 0.026)}px "Manrope Variable", system-ui, sans-serif`
    ctx.fillText('KAARU · CORPORATE', x, h * 0.86)
  } else {
    ctx.fillStyle = '#e2c48c'
    ctx.font = `600 ${Math.round(w * 0.05)}px "Fraunces Variable", Georgia, serif`
    ctx.fillText('KAARU', x, lidH + h * 0.17)

    ctx.fillStyle = 'rgba(246,237,225,0.62)'
    ctx.font = `600 ${Math.round(w * 0.022)}px "Manrope Variable", system-ui, sans-serif`
    ctx.fillText(product.collection.toUpperCase(), x, lidH + h * 0.235)

    const { px, lines } = fitTitle(ctx, product.title, maxW, Math.round(w * 0.066), 2)
    ctx.fillStyle = CREAM
    ctx.font = `600 ${px}px "Fraunces Variable", Georgia, serif`
    lines.forEach((l, i) => ctx.fillText(l, x, lidH + h * 0.37 + i * px * 1.1))

    const meta = [product.pieces ? `${product.pieces} pieces` : null, product.cocoa != null ? `${product.cocoa}%` : null, product.weight]
      .filter(Boolean)
      .join(' · ')
    ctx.fillStyle = 'rgba(246,237,225,0.7)'
    ctx.font = `600 ${Math.round(w * 0.026)}px "Manrope Variable", system-ui, sans-serif`
    ctx.fillText(meta, x, h * 0.86)
  }

  drawRibbon(ctx, w, h)
}

/** Draws the product face at `w` px wide; height follows the face aspect. */
export function makeFaceCanvas(
  product: Product,
  width = Math.max(1024, WRAPPERS.textureSize),
  into?: HTMLCanvasElement,
) {
  const box = isBoxArt(product)
  const w = width
  const h = Math.round(box ? width / BOX_ASPECT : width / BAR_ASPECT)
  const c = into ?? document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) return c
  if (box) drawBoxFace(ctx, product, w, h)
  else drawBarFace(ctx, product, w, h)
  return c
}

/** Back-compat name used by the 3D shelf. */
export const makeWrapperCanvas = makeFaceCanvas

const cache = new Map<string, HTMLCanvasElement>()
export function wrapperCanvasCached(product: Product) {
  const key = `${product.sku}:${product.art}:${product.accent}`
  const hit = cache.get(key)
  if (hit) return hit
  const made = makeFaceCanvas(product)
  cache.set(key, made)
  return made
}

/** Forget cached faces (e.g. after web fonts finish loading). */
export function clearFaceCache() {
  cache.clear()
}
