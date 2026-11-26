/**
 * Draft mode is opt-in only: `?draft=1`.
 *
 * Reviewer-facing labels and the "what is still empty" panel live behind this
 * flag. Nothing here ever appears on the public site.
 */
let cached: boolean | null = null

export function isDraft() {
  if (cached !== null) return cached
  if (typeof window === 'undefined') return (cached = false)
  try {
    cached = new URLSearchParams(window.location.search).get('draft') === '1'
  } catch {
    cached = false
  }
  return cached
}
