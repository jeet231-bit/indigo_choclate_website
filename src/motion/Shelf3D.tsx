import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { useReducedMotion } from 'framer-motion'
import type { Product } from '../data/products'
import { useMotionTier } from './useMotionTier'
import { useNearViewport, useDocumentVisible } from './useNearViewport'
import { faceAspect, isBoxArt, makeFaceCanvas, wrapperCanvasCached } from './shelfWrapper'

/**
 * Full-bleed 3D shelf (full tier only).
 * - An endless rail: boxes drift right → left on their own and wrap around.
 *   The drift pauses on hover, while dragging, for a moment after any manual
 *   input, while a product panel is open, and entirely under reduced motion.
 * - Drag / horizontal wheel / ← → move the rail; click (or Enter) opens a box:
 *   it comes forward, spins once and the side panel opens.
 * - Desktop shows ~3.5 items across content width; tablet ~2.5.
 * - Hover tilt capped at 8 deg (0.14 rad); at rest every box faces straight forward.
 * - Full-bleed 100vw container with 6% CSS edge fade mask.
 *
 * Note: no pointer capture on the wrapper — capturing the pointer there
 * retargets the click away from the canvas, so r3f never saw it.
 */
export function ShelfCanvas({
  products,
  onOpen,
  activeId,
}: {
  products: Product[]
  onOpen: (p: Product) => void
  activeId: string | null
}) {
  const { dpr } = useMotionTier()
  const reduce = useReducedMotion()
  const { ref, near } = useNearViewport<HTMLDivElement>('60%')
  const visible = useDocumentVisible()
  const [ready, setReady] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const drag = useRef({ active: false, startX: 0, lastX: 0, moved: 0, velocity: 0 })
  const offset = useRef(0)
  const target = useRef(0)
  const lastInput = useRef(-Infinity)
  const [kbIndex, setKbIndex] = useState(0)
  const api = useRef<{ focus: (i: number) => void; open: (i: number) => void } | null>(null)
  const n = products.length

  const touch = () => {
    lastInput.current = performance.now()
  }

  // drag tracking on window, so the canvas still receives its own click
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = drag.current
      if (!d.active) return
      const dx = e.clientX - d.lastX
      d.lastX = e.clientX
      d.moved += Math.abs(dx)
      d.velocity = dx
      target.current -= dx * 0.0085
      lastInput.current = performance.now()
    }
    const onUp = () => {
      drag.current.active = false
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [])

  return (
    <div
      ref={ref}
      className="relative w-screen select-none"
      style={{ marginLeft: 'calc(50% - 50vw)', touchAction: 'pan-y' }}
      role="group"
      aria-label="Signature collections shelf"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault()
          touch()
          const next = (kbIndex + 1) % n
          setKbIndex(next)
          api.current?.focus(next)
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault()
          touch()
          const next = (kbIndex - 1 + n) % n
          setKbIndex(next)
          api.current?.focus(next)
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          api.current?.open(kbIndex)
        }
      }}
      onPointerDown={(e) => {
        drag.current = { active: true, startX: e.clientX, lastX: e.clientX, moved: 0, velocity: 0 }
        touch()
      }}
      onWheel={(e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          target.current += e.deltaX * 0.006
          touch()
        } else if (e.shiftKey) {
          target.current += e.deltaY * 0.006
          touch()
        }
      }}
    >
      <div
        className="relative h-[42vh] min-h-[300px] max-h-[460px] w-full"
        style={{
          maskImage: 'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)',
        }}
      >
        {!ready && (
          <div className="absolute inset-0 grid place-items-center">
            <p className="text-[0.62rem] uppercase tracking-[0.2em] text-milk/30">Lifting the shelf…</p>
          </div>
        )}
        {near && (
          <Canvas
            dpr={[1, dpr]}
            frameloop={visible ? 'always' : 'never'}
            camera={{ position: [0, 0, 7.6], fov: 30 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              gl.setClearColor(0x000000, 0)
              gl.toneMapping = THREE.ACESFilmicToneMapping
              gl.toneMappingExposure = 1.08
              setReady(true)
            }}
            style={{ pointerEvents: 'auto' }}
          >
            <ambientLight intensity={1.05} color="#fff1dc" />
            <directionalLight position={[3, 5, 6]} intensity={2.2} color="#fff6e6" />
            <directionalLight position={[-4, 2, 4]} intensity={0.85} color="#d4a360" />
            <Suspense fallback={null}>
              <Rail
                products={products}
                offset={offset}
                target={target}
                drag={drag}
                hovered={hovered}
                setHovered={setHovered}
                onOpen={onOpen}
                api={api}
                activeId={activeId}
                autoplay={!reduce}
                lastInput={lastInput}
              />
            </Suspense>
          </Canvas>
        )}
      </div>
      <div className="pad-x shell pointer-events-none mt-1 flex items-center justify-between text-[0.62rem] uppercase tracking-[0.16em] text-milk/35">
        <span>Drag · scroll · ← →</span>
        <span>Tap a box to open it</span>
      </div>
      <p className="sr-only" aria-live="polite">
        {products[kbIndex]?.title}
      </p>
    </div>
  )
}

type RailProps = {
  products: Product[]
  offset: React.MutableRefObject<number>
  target: React.MutableRefObject<number>
  drag: React.MutableRefObject<{ active: boolean; startX: number; lastX: number; moved: number; velocity: number }>
  hovered: string | null
  setHovered: (id: string | null) => void
  onOpen: (p: Product) => void
  api: React.MutableRefObject<{ focus: (i: number) => void; open: (i: number) => void } | null>
  activeId: string | null
  autoplay: boolean
  lastInput: React.MutableRefObject<number>
}

/** Pause the drift this long after any drag, wheel or key input (ms). */
const RESUME_AFTER = 2200

function Rail({
  products,
  offset,
  target,
  drag,
  hovered,
  setHovered,
  onOpen,
  api,
  activeId,
  autoplay,
  lastInput,
}: RailProps) {
  const slots = useRef<(THREE.Group | null)[]>([])
  const { viewport, size } = useThree()
  const focused = activeId ? products.findIndex((p) => p.id === activeId) : -1

  // Compute world-space content column edges so item 0 starts at the `.shell` left edge.
  const contentPx = Math.min(size.width * 0.92, 1320)
  const contentRatio = contentPx / Math.max(1, size.width)
  const contentWorldW = viewport.width * contentRatio
  const leftEdge = -contentWorldW / 2
  const visibleCount = size.width >= 1024 ? 3.5 : 2.5
  const spacing = contentWorldW / visibleCount
  const itemH = viewport.height * 0.62
  const barW = Math.min(spacing * 0.78, itemH * 0.74)
  const startX = leftEdge + barW / 2
  const loop = products.length * spacing
  // wrap window: one slot beyond each edge of the full-bleed canvas
  const wrapLo = -viewport.width / 2 - spacing

  // nearest rail offset that brings item i to the first slot
  const offsetFor = (i: number) => {
    const base = i * spacing
    return base + Math.round((target.current - base) / loop) * loop
  }

  useEffect(() => {
    api.current = {
      focus: (i: number) => {
        target.current = offsetFor(i)
      },
      open: (i: number) => {
        target.current = offsetFor(i)
        onOpen(products[i])
      },
    }
  })

  useFrame((_, delta) => {
    const d = Math.min(0.05, delta)
    if (!drag.current.active) {
      target.current -= drag.current.velocity * 0.018
      drag.current.velocity *= 0.88
      if (Math.abs(drag.current.velocity) < 0.02) drag.current.velocity = 0
    }

    // gentle right → left drift
    const idle = performance.now() - lastInput.current > RESUME_AFTER
    if (autoplay && idle && !drag.current.active && hovered === null && focused < 0) {
      target.current += spacing * 0.26 * d
    }

    offset.current += (target.current - offset.current) * Math.min(1, d * 8)

    for (let i = 0; i < products.length; i++) {
      const g = slots.current[i]
      if (!g) continue
      const raw = startX + i * spacing - offset.current
      g.position.x = ((((raw - wrapLo) % loop) + loop) % loop) + wrapLo
    }
  })

  return (
    <group>
      {products.map((p, i) => (
        <group
          key={p.id}
          ref={(el) => {
            slots.current[i] = el
          }}
        >
          <ShelfItem
            product={p}
            x={0}
            barW={barW}
            spacing={spacing}
            itemH={itemH}
            hovered={hovered === p.id}
            onHover={(h) => setHovered(h ? p.id : null)}
            onSelect={() => {
              if (drag.current.moved > 8) return
              onOpen(p)
            }}
            focused={focused === i}
          />
        </group>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -itemH / 2 - 0.08, 0]}>
        <planeGeometry args={[viewport.width + 6, 2.2]} />
        <meshStandardMaterial color="#3a2418" roughness={0.88} metalness={0.05} />
      </mesh>
    </group>
  )
}

function ShelfItem({
  product,
  x,
  barW,
  spacing,
  itemH,
  hovered,
  focused,
  onHover,
  onSelect,
}: {
  product: Product
  x: number
  barW: number
  spacing: number
  itemH: number
  hovered: boolean
  focused: boolean
  onHover: (h: boolean) => void
  onSelect: () => void
}) {
  const group = useRef<THREE.Group | null>(null)
  const canvas = useMemo(() => wrapperCanvasCached(product), [product])
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    return t
  }, [canvas])
  useEffect(() => () => texture.dispose(), [texture])
  // redraw the face once the brand fonts are in, so the wordmark isn't in Georgia
  useEffect(() => {
    let alive = true
    document.fonts?.ready.then(() => {
      if (!alive) return
      makeFaceCanvas(product, canvas.width, canvas)
      texture.needsUpdate = true
    })
    return () => {
      alive = false
    }
  }, [product, canvas, texture])

  const isBox = isBoxArt(product)
  const spin = useRef(0)
  const spinFrom = useRef<number | null>(null)

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    const targetZ = focused ? 1.8 : 0
    g.position.z += (targetZ - g.position.z) * Math.min(1, delta * 5)

    if (focused) {
      if (spinFrom.current === null) spinFrom.current = state.clock.elapsedTime
      const t = Math.min(1, (state.clock.elapsedTime - spinFrom.current) / 2.4)
      spin.current = t * Math.PI * 2
    } else {
      spinFrom.current = null
      spin.current += (0 - spin.current) * Math.min(1, delta * 6)
    }

    // At rest: face straight forward (no resting tilt). Hover tilt capped at 8 deg (0.14 rad).
    const maxTilt = 0.14
    const tiltX = hovered ? Math.max(-maxTilt, Math.min(maxTilt, state.pointer.y * 0.14)) : 0
    const tiltY = hovered ? Math.max(-maxTilt, Math.min(maxTilt, state.pointer.x * 0.14)) : 0
    g.rotation.x += (tiltX - g.rotation.x) * Math.min(1, delta * 7)
    g.rotation.y += (tiltY + spin.current - g.rotation.y) * Math.min(1, delta * 7)

    const s = hovered ? 1.04 : 1
    g.scale.x += (s - g.scale.x) * Math.min(1, delta * 8)
    g.scale.y += (s - g.scale.y) * Math.min(1, delta * 8)
    g.scale.z += (s - g.scale.z) * Math.min(1, delta * 8)
  })

  // size each item to its face artwork so the texture is never stretched
  const w = isBox ? Math.min(barW * 1.5, spacing * 0.9) : barW
  const h = w / faceAspect(product)
  const d = isBox ? 0.55 : 0.18
  const y = -itemH / 2 + h / 2 // stand on the shelf floor

  return (
    <group ref={group} position={[x, y, 0]}>
      <RoundedBox
        args={[w, h, d]}
        radius={0.03}
        smoothness={3}
        onPointerOver={(e) => {
          e.stopPropagation()
          onHover(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          onHover(false)
          document.body.style.cursor = ''
        }}
        onClick={(e) => {
          e.stopPropagation()
          onSelect()
        }}
      >
        <meshPhysicalMaterial
          map={texture}
          roughness={0.55}
          metalness={0.05}
          clearcoat={0.25}
          clearcoatRoughness={0.5}
        />
      </RoundedBox>

      {focused && (
        <group position={[w / 2, h / 2, d / 2 + 0.004]}>
          <mesh rotation={[0, 0, -Math.PI / 4]} position={[-0.16, -0.16, 0.02]}>
            <circleGeometry args={[0.28, 3, Math.PI * 0.5]} />
            <meshPhysicalMaterial color="#2a190f" roughness={0.45} metalness={0.2} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[0.5, 0, -Math.PI / 4]} position={[-0.14, -0.14, 0.06]}>
            <circleGeometry args={[0.27, 3, Math.PI * 0.5]} />
            <meshPhysicalMaterial color="#d8b573" metalness={0.75} roughness={0.24} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  )
}
