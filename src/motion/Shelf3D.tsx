import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { Product } from '../data/products'
import { useMotionTier } from './useMotionTier'
import { useNearViewport, useDocumentVisible } from './useNearViewport'
import { wrapperCanvasCached } from './shelfWrapper'

/**
 * Full-bleed 3D shelf (full tier only).
 * - First product's left edge aligns with the `.shell` content column left edge.
 * - Drag clamped so the first item cannot pass the left edge and the last cannot pass the right edge.
 * - Desktop shows ~3.5 items across content width; tablet ~2.5. Product height ~60% of canvas height.
 * - Hover tilt capped at 8 deg (0.14 rad); at rest every box faces straight forward.
 * - Full-bleed 100vw container with 6% CSS edge fade mask.
 */
export function ShelfCanvas({ products, onOpen }: { products: Product[]; onOpen: (p: Product) => void }) {
  const { dpr } = useMotionTier()
  const { ref, near } = useNearViewport<HTMLDivElement>('60%')
  const visible = useDocumentVisible()
  const [ready, setReady] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const drag = useRef({ active: false, startX: 0, lastX: 0, moved: 0, velocity: 0 })
  const offset = useRef(0)
  const target = useRef(0)
  const [kbIndex, setKbIndex] = useState(0)
  const api = useRef<{ focus: (i: number) => void; open: (i: number) => void } | null>(null)

  return (
    <div
      ref={ref}
      className="relative w-screen"
      style={{ marginLeft: 'calc(50% - 50vw)', touchAction: 'pan-y' }}
      role="group"
      aria-label="Signature collections shelf"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault()
          const next = Math.min(products.length - 1, kbIndex + 1)
          setKbIndex(next)
          api.current?.focus(next)
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault()
          const next = Math.max(0, kbIndex - 1)
          setKbIndex(next)
          api.current?.focus(next)
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          api.current?.open(kbIndex)
        }
      }}
      onPointerDown={(e) => {
        drag.current = { active: true, startX: e.clientX, lastX: e.clientX, moved: 0, velocity: 0 }
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d.active) return
        const dx = e.clientX - d.lastX
        d.lastX = e.clientX
        d.moved += Math.abs(dx)
        d.velocity = dx
        target.current -= dx * 0.0085
      }}
      onPointerUp={() => {
        drag.current.active = false
      }}
      onPointerCancel={() => {
        drag.current.active = false
      }}
      onWheel={(e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          target.current += e.deltaX * 0.006
        } else if (e.shiftKey) {
          target.current += e.deltaY * 0.006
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
              />
            </Suspense>
          </Canvas>
        )}
      </div>
      <div className="pad-x shell pointer-events-none mt-1 flex items-center justify-between text-[0.62rem] uppercase tracking-[0.16em] text-milk/35">
        <span>Drag · scroll · ← →</span>
        <span>Tap a bar to open it</span>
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
}

function Rail({ products, offset, target, drag, hovered, setHovered, onOpen, api }: RailProps) {
  const group = useRef<THREE.Group | null>(null)
  const [focused, setFocused] = useState<number | null>(null)
  const { viewport, size } = useThree()

  // Compute world-space content column edges so item 0 aligns with the `.shell` left edge.
  const contentPx = Math.min(size.width * 0.92, 1320)
  const contentRatio = contentPx / Math.max(1, size.width)
  const contentWorldW = viewport.width * contentRatio
  const leftEdge = -contentWorldW / 2
  const visibleCount = size.width >= 1024 ? 3.5 : 2.5
  const spacing = contentWorldW / visibleCount
  const itemH = viewport.height * 0.62
  const barW = Math.min(spacing * 0.78, itemH * 0.74)
  const startX = leftEdge + barW / 2
  const maxOffset = Math.max(0, (products.length - 1) * spacing + barW - contentWorldW)

  useEffect(() => {
    api.current = {
      focus: (i: number) => {
        target.current = Math.max(0, Math.min(maxOffset, i * spacing))
      },
      open: (i: number) => {
        setFocused(i)
        target.current = Math.max(0, Math.min(maxOffset, i * spacing))
        onOpen(products[i])
      },
    }
  }, [api, maxOffset, onOpen, products, spacing, target])

  useFrame((_, delta) => {
    if (!drag.current.active) {
      target.current -= drag.current.velocity * 0.018
      drag.current.velocity *= 0.88
      if (Math.abs(drag.current.velocity) < 0.02) drag.current.velocity = 0
    }
    target.current = Math.max(0, Math.min(maxOffset, target.current))
    offset.current += (target.current - offset.current) * Math.min(1, delta * 8)
    if (group.current) group.current.position.x = -offset.current
  })

  return (
    <group ref={group}>
      {products.map((p, i) => (
        <ShelfItem
          key={p.id}
          product={p}
          x={startX + i * spacing}
          barW={barW}
          itemH={itemH}
          hovered={hovered === p.id}
          onHover={(h) => setHovered(h ? p.id : null)}
          onSelect={() => {
            if (drag.current.moved > 8) return
            setFocused(i)
            onOpen(p)
          }}
          focused={focused === i}
        />
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[startX + ((products.length - 1) * spacing) / 2, -itemH / 2 - 0.08, 0]}>
        <planeGeometry args={[products.length * spacing + 4, 2.2]} />
        <meshStandardMaterial color="#3a2418" roughness={0.88} metalness={0.05} />
      </mesh>
    </group>
  )
}

function ShelfItem({
  product,
  x,
  barW,
  itemH,
  hovered,
  focused,
  onHover,
  onSelect,
}: {
  product: Product
  x: number
  barW: number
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

  const isBox = product.art === 'bonbons' || product.art === 'hamper' || product.art === 'corporate'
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

  const w = isBox ? barW * 1.05 : barW
  const h = isBox ? itemH * 0.92 : itemH
  const d = isBox ? 0.55 : 0.18

  return (
    <group ref={group} position={[x, 0, 0]}>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation()
          onHover(true)
          document.body.style.cursor = 'grab'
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
        <RoundedBox args={[w, h, d]} radius={0.03} smoothness={3}>
          <meshPhysicalMaterial
            map={texture}
            roughness={0.55}
            metalness={0.05}
            clearcoat={0.25}
            clearcoatRoughness={0.5}
          />
        </RoundedBox>
      </mesh>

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
