import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionTier } from './useMotionTier'

/**
 * Touchable gold foil: rub with a finger or cursor to reveal what's beneath.
 *
 * - Pointer erases with destination-out using a soft brush.
 * - Sampling every 300ms; at ≥55% cleared it auto-dissolves the rest.
 * - Mobile never hijacks a vertical swipe: scratching only starts after a
 *   150ms press-and-hold, and aborts if the finger travels vertically.
 * - A visible "Reveal" button is always present for keyboard/screen readers.
 */
export function FoilScratch({
  children,
  label = 'Tap to reveal',
  className = '',
  onReveal,
  height,
}: {
  children: React.ReactNode
  label?: string
  className?: string
  onReveal?: () => void
  height?: number
}) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { tier } = useMotionTier()
  const isStatic = tier === 'static'
  const [revealed, setRevealed] = useState(false)
  const [fading, setFading] = useState(false)
  const state = useRef({
    drawing: false,
    holdTimer: 0,
    start: { x: 0, y: 0 },
    tentative: false,
    cleared: 0,
    lastSample: 0,
    done: false,
  })

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current
    const host = hostRef.current
    if (!canvas || !host) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = host.clientWidth
    const h = host.clientHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalCompositeOperation = 'source-over'

    // Base foil gradient.
    const g = ctx.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#d9b878')
    g.addColorStop(0.28, '#b8934c')
    g.addColorStop(0.5, '#f0d9a8')
    g.addColorStop(0.72, '#c19a52')
    g.addColorStop(1, '#a8823d')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)

    // Crinkle: short random strokes + specular flecks.
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    ctx.globalAlpha = 0.16
    for (let i = 0; i < Math.round(w * h * 0.0012); i++) {
      const x = rnd() * w
      const y = rnd() * h
      const len = 6 + rnd() * 26
      const a = rnd() * Math.PI
      ctx.strokeStyle = rnd() > 0.5 ? '#fff6e0' : '#8a6a2c'
      ctx.lineWidth = 0.6 + rnd() * 0.9
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len)
      ctx.stroke()
    }
    ctx.globalAlpha = 1

    // Soft light band across the sheet.
    const sheen = ctx.createLinearGradient(0, h * 0.1, w, h * 0.9)
    sheen.addColorStop(0, 'rgba(255,248,230,0)')
    sheen.addColorStop(0.45, 'rgba(255,248,230,0.24)')
    sheen.addColorStop(0.6, 'rgba(255,248,230,0)')
    ctx.fillStyle = sheen
    ctx.fillRect(0, 0, w, h)
  }, [])

  useEffect(() => {
    if (isStatic) return
    paintFoil()
    const ro = new ResizeObserver(() => {
      if (!state.current.done) paintFoil()
    })
    if (hostRef.current) ro.observe(hostRef.current)
    return () => ro.disconnect()
  }, [isStatic, paintFoil])

  const finish = useCallback(() => {
    if (state.current.done) return
    state.current.done = true
    setFading(true)
    const canvas = canvasRef.current
    if (canvas) {
      canvas.style.transition = 'opacity .5s ease-out'
      canvas.style.opacity = '0'
    }
    window.setTimeout(() => setRevealed(true), 500)
    onReveal?.()
  }, [onReveal])

  const sample = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || state.current.done) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { width, height } = canvas
    const data = ctx.getImageData(0, 0, width, height).data
    let clear = 0
    // Sample a grid rather than every pixel.
    for (let i = 3; i < data.length; i += 4 * 24) {
      if (data[i] < 24) clear++
    }
    const total = Math.ceil(data.length / (4 * 24))
    state.current.cleared = clear / total
    if (state.current.cleared >= 0.55) finish()
  }, [finish])

  const brush = (x: number, y: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const rect = canvas.getBoundingClientRect()
    const scale = canvas.width / rect.width
    const cx = x * scale
    const cy = y * scale
    const radius = (rect.width < 480 ? 56 : 40) * scale
    ctx.globalCompositeOperation = 'destination-out'
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
    grad.addColorStop(0, 'rgba(0,0,0,1)')
    grad.addColorStop(0.6, 'rgba(0,0,0,0.85)')
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.fill()

    const now = performance.now()
    if (now - state.current.lastSample > 300) {
      state.current.lastSample = now
      sample()
    }
  }

  const pos = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const onPointerDown = (e: React.PointerEvent) => {
    if (state.current.done) return
    const s = state.current
    s.start = { x: e.clientX, y: e.clientY }
    if (e.pointerType === 'touch') {
      // Hold first: a vertical swipe must stay a swipe.
      s.tentative = true
      s.holdTimer = window.setTimeout(() => {
        s.tentative = false
        s.drawing = true
        const p = pos(e)
        brush(p.x, p.y)
        if (navigator.vibrate) navigator.vibrate(8)
      }, 150)
    } else {
      s.drawing = true
      const p = pos(e)
      brush(p.x, p.y)
    }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const s = state.current
    if (s.done) return
    if (s.tentative) {
      const dy = Math.abs(e.clientY - s.start.y)
      const dx = Math.abs(e.clientX - s.start.x)
      // Clearly vertical before the hold completes → let the page scroll.
      if (dy > 12 && dy > dx) {
        window.clearTimeout(s.holdTimer)
        s.tentative = false
        return
      }
    }
    if (!s.drawing) return
    const p = pos(e)
    brush(p.x, p.y)
  }

  const end = () => {
    const s = state.current
    window.clearTimeout(s.holdTimer)
    s.tentative = false
    s.drawing = false
    sample()
  }

  return (
    <div ref={hostRef} className={`relative overflow-hidden ${className}`} style={height ? { minHeight: height } : undefined}>
      <div className={revealed ? '' : 'pointer-events-none select-none'} aria-hidden={!revealed}>
        {children}
      </div>

      {!revealed && (
        <>
          {isStatic ? (
            <div
              className="foil-still absolute inset-0 transition-opacity duration-500"
              style={{ opacity: fading ? 0 : 1 }}
              aria-hidden
            />
          ) : (
            <canvas
              ref={canvasRef}
              className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
              aria-hidden
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={end}
              onPointerLeave={end}
              onPointerCancel={end}
            />
          )}
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4 sm:p-5">
            <p className="text-[0.62rem] uppercase tracking-[0.16em] text-cocoa/60">Rub to reveal</p>
            <button
              type="button"
              onClick={finish}
              className="rounded-full border border-cocoa/30 bg-cream/80 px-4 py-2 text-[0.72rem] font-semibold text-cocoa backdrop-blur-sm transition-colors hover:bg-cream"
            >
              {label}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
