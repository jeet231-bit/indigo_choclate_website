/**
 * Every asset path in the experience lives here.
 *
 * Drop real photographs at these paths (webp or jpg) and the components pick
 * them up automatically. Until a file exists, a warm generated stand-in is
 * drawn in the browser. Nothing about this is surfaced on the public site.
 */

export type AssetSlot = {
  /** Where the component looks for the real asset. */
  src: string
  /** Human description, used only by the ?draft=1 panel. */
  label: string
}

const slot = (src: string, label: string): AssetSlot => ({ src, label })

/* ---------------- bean-to-bar stills ---------------- */

/** Five landscape scenes, in step order. */
export const WALKTHROUGH_STILLS: AssetSlot[] = [
  slot('/assets/studio/01-bean.webp', 'Cocoa pods in the shade'),
  slot('/assets/studio/02-ferment.webp', 'Wooden fermentation boxes'),
  slot('/assets/studio/03-roast.webp', 'Drum roaster'),
  slot('/assets/studio/04-conche.webp', 'Stone melanger'),
  slot('/assets/studio/05-temper.webp', 'Marble tempering slab'),
]

/* ---------------- product wrappers ---------------- */

export const WRAPPERS = {
  /** Generated in-browser until real artwork arrives. */
  perSku: (sku: string): AssetSlot => slot(`/assets/wrappers/${sku.toLowerCase()}.webp`, `${sku} wrapper`),
  textureSize: 1024,
}

/** Empty award names whose artwork slots are still unfilled. */
export const emptyAssetFields = (): string[] => WALKTHROUGH_STILLS.map((s) => s.src)
