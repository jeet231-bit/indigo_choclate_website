import type { Product } from '../data/products'
import { BAR_ASPECT, BOX_ASPECT, INK, isBoxArt, makeFaceCanvas } from './shelfWrapper'

/**
 * The "studio set" for product imagery — every card uses the same camera.
 *
 *  Frame     4 : 5 (W × H), product layer is a transparent PNG; the backdrop
 *            is the CSS `.studio-set` gradient so it is identical everywhere.
 *  Scale     product is 60% of the frame width, centred, centre at 46% height.
 *  Angle     rotated −4° (same for every product, within the 6° limit).
 *  Light     soft warm key from the top left; thickness falls down-right.
 *  Shadow    one soft floor shadow under the product.
 *
 * The product face comes from `makeFaceCanvas`, the same generator the 3D
 * shelf textures use, so the shop and the shelf always match.
 */

export const STUDIO_W = 800
export const STUDIO_H = 1000
const SCALE = 0.6
const CENTRE_Y = 0.46
const ANGLE = (-4 * Math.PI) / 180

function draw(product: Product): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = STUDIO_W
  c.height = STUDIO_H
  const ctx = c.getContext('2d')
  if (!ctx) return c

  const box = isBoxArt(product)
  const w = STUDIO_W * SCALE
  const h = box ? w / BOX_ASPECT : w / BAR_ASPECT
  const cx = STUDIO_W / 2
  const cy = STUDIO_H * CENTRE_Y
  const depth = box ? 20 : 9

  /* floor shadow — drawn off-canvas and cast back in with shadowOffset */
  ctx.save()
  const off = 4000
  ctx.shadowColor = 'rgba(8,4,2,0.62)'
  ctx.shadowBlur = 38
  ctx.shadowOffsetX = off
  ctx.fillStyle = '#000'
  ctx.beginPath()
  ctx.ellipse(cx + 8 - off, cy + h / 2 + 22, w * 0.5, 20, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(ANGLE)

  /* thickness, falling away from the top-left light */
  // an offset slab behind the face: only its right and bottom edges show
  ctx.fillStyle = box ? 'rgba(18,10,6,0.95)' : '#bda57f'
  ctx.fillRect(-w / 2 + depth, -h / 2 + depth, w, h)

  /* the face, with a soft contact shadow */
  ctx.save()
  ctx.shadowColor = 'rgba(8,4,2,0.45)'
  ctx.shadowBlur = 26
  ctx.shadowOffsetX = 6
  ctx.shadowOffsetY = 12
  ctx.drawImage(makeFaceCanvas(product, Math.round(w * 2)), -w / 2, -h / 2, w, h)
  ctx.restore()

  /* key light: a faint sheen from the top left */
  const sheen = ctx.createLinearGradient(-w / 2, -h / 2, w / 4, h / 3)
  sheen.addColorStop(0, 'rgba(255,244,224,0.16)')
  sheen.addColorStop(1, 'rgba(255,244,224,0)')
  ctx.fillStyle = sheen
  ctx.fillRect(-w / 2, -h / 2, w, h)

  if (!box) {
    /* foil corner folded back, top right: chocolate shows through */
    const s = w * 0.2
    const x0 = w / 2
    const y0 = -h / 2
    ctx.fillStyle = '#3a1d0f'
    ctx.beginPath()
    ctx.moveTo(x0 - s, y0)
    ctx.lineTo(x0, y0)
    ctx.lineTo(x0, y0 + s)
    ctx.closePath()
    ctx.fill()
    // a hint of the square's edge
    ctx.strokeStyle = 'rgba(255,220,180,0.14)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x0 - s * 0.62, y0 + 2)
    ctx.lineTo(x0 - 2, y0 + s * 0.62)
    ctx.stroke()
    // the flap
    ctx.save()
    ctx.shadowColor = 'rgba(8,4,2,0.45)'
    ctx.shadowBlur = 10
    ctx.shadowOffsetX = -3
    ctx.shadowOffsetY = 4
    const foil = ctx.createLinearGradient(x0 - s, y0, x0, y0 + s)
    foil.addColorStop(0, '#f2d9a6')
    foil.addColorStop(0.45, '#c9a45c')
    foil.addColorStop(1, '#a9863f')
    ctx.fillStyle = foil
    ctx.beginPath()
    ctx.moveTo(x0 - s, y0)
    ctx.lineTo(x0, y0 + s)
    ctx.lineTo(x0 - s * 0.92, y0 + s * 0.92)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  ctx.restore()

  if (product.art === 'corporate') {
    /* "With care" card — kept fully inside the frame, clear of the logo plate */
    const cw = 160
    const ch = 92
    ctx.save()
    ctx.translate(cx + w * 0.36, cy + h / 2 + 4)
    ctx.rotate((5 * Math.PI) / 180)
    ctx.shadowColor = 'rgba(8,4,2,0.5)'
    ctx.shadowBlur = 18
    ctx.shadowOffsetY = 8
    ctx.fillStyle = '#f6ede1'
    ctx.fillRect(-cw / 2, -ch / 2, cw, ch)
    ctx.shadowColor = 'transparent'
    ctx.fillStyle = INK
    ctx.textAlign = 'left'
    ctx.font = 'italic 400 24px "Fraunces Variable", Georgia, serif'
    ctx.fillText('With care,', -cw / 2 + 16, -ch / 2 + 38)
    ctx.fillStyle = 'rgba(42,26,18,0.25)'
    ctx.fillRect(-cw / 2 + 16, -ch / 2 + 52, cw - 32, 1.5)
    ctx.fillStyle = 'rgba(42,26,18,0.55)'
    ctx.font = '600 9px "Manrope Variable", system-ui, sans-serif'
    ctx.fillText('KAARU CHOCOLATE WORKS', -cw / 2 + 16, -ch / 2 + 72)
    ctx.restore()
  }

  return c
}

const urls = new Map<string, Promise<string>>()

/** Object URL of the product layer (transparent PNG), cached per product. */
export function studioUrl(product: Product): Promise<string> {
  const key = `${product.sku}:${product.art}:${product.accent}`
  const hit = urls.get(key)
  if (hit) return hit
  const p = (document.fonts?.ready ?? Promise.resolve())
    .then(
      () =>
        new Promise<string>((resolve) => {
          const c = draw(product)
          c.toBlob((b) => resolve(b ? URL.createObjectURL(b) : c.toDataURL('image/png')), 'image/png')
        }),
    )
  urls.set(key, p)
  return p
}
