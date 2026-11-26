import type { Product } from '../data/products'
import { WRAPPERS } from '../content/assets'

/**
 * High-contrast wrapper artwork generated at >= 1024px from product data.
 * Product name is >= 10% of box width in deep cocoa (#2a1a12) on cream so
 * every bar is legible on the shelf without hovering.
 */
export function makeWrapperCanvas(product: Product, size = Math.max(1024, WRAPPERS.textureSize)) {
  const w = size
  const h = Math.round(size * 1.38)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  if (!ctx) return c

  // Crisp cream paper base.
  const base = ctx.createLinearGradient(0, 0, w, h)
  base.addColorStop(0, '#f8f0e4')
  base.addColorStop(0.55, '#f1e4d1')
  base.addColorStop(1, '#e6d4bc')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)

  // Subtle collection wash at top-right.
  const wash = ctx.createRadialGradient(w * 0.85, h * 0.12, 0, w * 0.85, h * 0.12, w * 0.9)
  wash.addColorStop(0, `${product.accent}33`)
  wash.addColorStop(1, '#00000000')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, w, h)

  // Gold foil spine band.
  const foil = ctx.createLinearGradient(0, 0, w * 0.18, h)
  foil.addColorStop(0, '#f4dba9')
  foil.addColorStop(0.4, '#c9a45c')
  foil.addColorStop(0.7, '#e9ca93')
  foil.addColorStop(1, '#a9863f')
  ctx.fillStyle = foil
  ctx.fillRect(0, 0, w * 0.15, h)

  // Hairline inner frame.
  ctx.strokeStyle = 'rgba(42,26,18,0.28)'
  ctx.lineWidth = 3
  ctx.strokeRect(w * 0.2, h * 0.06, w * 0.74, h * 0.88)

  // Brand wordmark.
  ctx.fillStyle = '#2a1a12'
  ctx.textAlign = 'left'
  ctx.font = `600 ${Math.round(w * 0.068)}px "Fraunces Variable", Georgia, serif`
  ctx.fillText('KAARU', w * 0.25, h * 0.165)

  ctx.font = `600 ${Math.round(w * 0.028)}px "Manrope Variable", system-ui, sans-serif`
  ctx.fillStyle = 'rgba(42,26,18,0.72)'
  ctx.fillText(product.collection.toUpperCase(), w * 0.25, h * 0.21)

  // Product title (>= 10% of box width, high-contrast cocoa on cream).
  const words = product.title.split(' ')
  ctx.fillStyle = '#2a1a12'
  const titlePx = Math.round(w * 0.102)
  ctx.font = `600 ${titlePx}px "Fraunces Variable", Georgia, serif`
  let y = h * 0.34
  let line = ''
  const maxLineW = w * 0.65
  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxLineW && line) {
      ctx.fillText(line, w * 0.25, y)
      line = word
      y += Math.round(titlePx * 1.12)
    } else {
      line = test
    }
  })
  if (line) ctx.fillText(line, w * 0.25, y)

  // Large cocoa %.
  if (product.cocoa != null) {
    ctx.fillStyle = '#2a1a12'
    ctx.font = `400 ${Math.round(w * 0.22)}px "Fraunces Variable", Georgia, serif`
    ctx.fillText(`${product.cocoa}%`, w * 0.24, h * 0.72)
    ctx.font = `600 ${Math.round(w * 0.032)}px "Manrope Variable", system-ui, sans-serif`
    ctx.fillStyle = 'rgba(42,26,18,0.75)'
    ctx.fillText('SINGLE-ORIGIN CACAO', w * 0.25, h * 0.765)
  }

  // Notes + weight.
  ctx.font = `600 ${Math.round(w * 0.034)}px "Manrope Variable", system-ui, sans-serif`
  ctx.fillStyle = '#2a1a12'
  ctx.fillText(product.notes.slice(0, 2).join(' · '), w * 0.25, h * 0.83)
  ctx.fillStyle = 'rgba(42,26,18,0.72)'
  ctx.fillText(product.weight, w * 0.25, h * 0.875)

  // Small print, as on a real wrapper.
  ctx.fillStyle = 'rgba(42,26,18,0.45)'
  ctx.font = `600 ${Math.round(w * 0.022)}px "Manrope Variable", system-ui, sans-serif`
  ctx.fillText('KAARU CHOCOLATE WORKS · KOCHI', w * 0.25, h * 0.92)

  return c
}

const cache = new Map<string, HTMLCanvasElement>()
export function wrapperCanvasCached(product: Product) {
  const hit = cache.get(product.sku)
  if (hit) return hit
  const made = makeWrapperCanvas(product)
  cache.set(product.sku, made)
  return made
}
