import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei'

/**
 * Hero bar — one calm object, scoped to the hero.
 *
 * A portrait bar of Idukki 70%, half unwrapped: gold foil and a printed paper
 * sleeve cover the lower half, the upper squares are bare, and the top-right
 * square has been snapped off and floats beside the bar.
 *
 * Intro (~2.4s, eased): the bar rises into its three-quarter pose, the sleeve
 * slides down to reveal the squares, then the corner square breaks away.
 * Idle: a slow float. Pointer: the bar tilts toward the cursor (max 6°,
 * spring-damped) and the key light follows, so the highlight moves on the foil.
 *
 * Full tier only. DPR ≤ 1.5, paused when the hero is off-screen.
 */

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

/* bar geometry (world units) */
const BAR_W = 1.36
const BAR_H = 2.4
const BAR_D = 0.16
const CELL_W = BAR_W / 2
const CELL_H = BAR_H / 4
const SQ_W = CELL_W - 0.13
const SQ_H = CELL_H - 0.12
const SQ_D = 0.08
const SQ_Z = BAR_D / 2 + SQ_D / 2 - 0.012
const colX = [-CELL_W / 2, CELL_W / 2]
const rowY = [-1.5 * CELL_H, -0.5 * CELL_H, 0.5 * CELL_H, 1.5 * CELL_H]

/* the snapped piece: top-right cell */
const PIECE_HOME = new THREE.Vector3(colX[1], rowY[3], 0)
const PIECE_OUT = new THREE.Vector3(1.12, 1.3, 0.62)
const PIECE_ROT = new THREE.Euler(0.42, -0.62, 0.5)

/* wrap */
const FOIL_TOP = 0.12
const FOIL_BOTTOM = -BAR_H / 2 - 0.03
const SLEEVE_TOP = -0.2
const SLEEVE_BOTTOM = -BAR_H / 2 - 0.045

function makeLabelTexture() {
  const c = document.createElement('canvas')
  c.width = 640
  c.height = 440
  const ctx = c.getContext('2d')!
  const draw = () => {
    const g = ctx.createLinearGradient(0, 0, 0, c.height)
    g.addColorStop(0, '#f6ecdb')
    g.addColorStop(1, '#ead9bd')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, c.width, c.height)

    ctx.strokeStyle = '#b8924a'
    ctx.lineWidth = 3
    ctx.strokeRect(26, 26, c.width - 52, c.height - 52)
    ctx.lineWidth = 1
    ctx.strokeRect(36, 36, c.width - 72, c.height - 72)

    ctx.textAlign = 'center'
    ctx.fillStyle = '#2a1a12'
    ctx.font = '500 92px "Fraunces Variable", Georgia, serif'
    ctx.fillText('Kaaru', c.width / 2, 170)

    ctx.fillStyle = '#9c7a36'
    ctx.font = '600 20px "Manrope Variable", system-ui, sans-serif'
    ctx.letterSpacing = '8px'
    ctx.fillText('CHOCOLATE WORKS', c.width / 2 + 4, 212)

    ctx.fillStyle = '#b8924a'
    ctx.fillRect(c.width / 2 - 60, 244, 120, 2)

    ctx.fillStyle = '#2a1a12'
    ctx.font = 'italic 300 50px "Fraunces Variable", Georgia, serif'
    ctx.letterSpacing = '0px'
    ctx.fillText('Idukki 70%', c.width / 2, 318)

    ctx.fillStyle = '#6b5544'
    ctx.font = '600 17px "Manrope Variable", system-ui, sans-serif'
    ctx.letterSpacing = '6px'
    ctx.fillText('SINGLE ORIGIN · DARK', c.width / 2 + 3, 362)
  }
  draw()
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  // redraw once the web fonts are in, so the label uses the brand serif
  document.fonts?.ready.then(() => {
    draw()
    tex.needsUpdate = true
  })
  return tex
}

/** Soft crinkle bump for the foil. */
function makeCrinkleTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, 256, 256)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  ctx.filter = 'blur(3px)'
  for (let i = 0; i < 140; i++) {
    const v = Math.floor(90 + rnd() * 90)
    ctx.fillStyle = `rgb(${v},${v},${v})`
    ctx.beginPath()
    const x = rnd() * 256
    const y = rnd() * 256
    ctx.moveTo(x, y)
    ctx.lineTo(x + (rnd() - 0.5) * 90, y + (rnd() - 0.5) * 60)
    ctx.lineTo(x + (rnd() - 0.5) * 90, y + (rnd() - 0.5) * 60)
    ctx.closePath()
    ctx.fill()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(1.5, 1.5)
  return tex
}

function Squares({ material, skip }: { material: THREE.Material; skip?: [number, number] }) {
  return (
    <>
      {colX.map((x, ci) =>
        rowY.map((y, ri) =>
          skip && skip[0] === ci && skip[1] === ri ? null : (
            <RoundedBox
              key={`${ci}-${ri}`}
              args={[SQ_W, SQ_H, SQ_D]}
              radius={0.035}
              smoothness={4}
              position={[x, y, SQ_Z]}
              material={material}
              castShadow
            />
          ),
        ),
      )}
    </>
  )
}

function BarScene({ start }: { start: number }) {
  const intro = useRef<THREE.Group | null>(null)
  const tiltGroup = useRef<THREE.Group | null>(null)
  const wrap = useRef<THREE.Group | null>(null)
  const piece = useRef<THREE.Group | null>(null)
  const light = useRef<THREE.DirectionalLight | null>(null)

  const spring = useRef({ x: 0, y: 0, vx: 0, vy: 0 })
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  const assets = useMemo(() => {
    const label = makeLabelTexture()
    const crinkle = makeCrinkleTexture()
    return {
      label,
      crinkle,
      chocolate: new THREE.MeshPhysicalMaterial({
        color: '#3d1f10',
        roughness: 0.34,
        metalness: 0.0,
        clearcoat: 0.6,
        clearcoatRoughness: 0.22,
        sheen: 0.4,
        sheenColor: '#8a5432',
      }),
      chocolateBody: new THREE.MeshPhysicalMaterial({
        color: '#32190c',
        roughness: 0.42,
        clearcoat: 0.4,
        clearcoatRoughness: 0.3,
      }),
      foil: new THREE.MeshPhysicalMaterial({
        color: '#d4ac5e',
        roughness: 0.24,
        metalness: 1,
        bumpMap: crinkle,
        bumpScale: 1.4,
        clearcoat: 0.3,
        clearcoatRoughness: 0.25,
      }),
      paper: new THREE.MeshPhysicalMaterial({ color: '#efe2cb', roughness: 0.78, sheen: 0.3, sheenColor: '#fff6e6' }),
      labelMat: new THREE.MeshPhysicalMaterial({ map: label, roughness: 0.7, clearcoat: 0.08 }),
      goldBand: new THREE.MeshPhysicalMaterial({ color: '#c9a45c', roughness: 0.28, metalness: 1 }),
    }
  }, [])
  useEffect(() => {
    const a = assets
    return () => {
      Object.values(a).forEach((x) => (x as { dispose?: () => void }).dispose?.())
    }
  }, [assets])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime - start
    const d = Math.min(0.05, delta)
    const ig = intro.current
    const tg = tiltGroup.current
    if (!ig || !tg) return

    /* ---------- intro timeline ---------- */
    const riseT = easeOut(clamp01(t / 1.1))
    const slideT = easeInOut(clamp01((t - 0.55) / 1.1))
    const snapT = easeOut(clamp01((t - 1.45) / 0.95))

    ig.position.y = -0.55 * (1 - riseT)
    ig.rotation.y = -0.9 * (1 - riseT)
    ig.scale.setScalar(0.88 + 0.12 * riseT)

    // sleeve + foil start covering the whole bar, then slide down to the lower half
    if (wrap.current) wrap.current.position.y = (1 - slideT) * 1.05

    // the corner square breaks away and floats
    if (piece.current) {
      const p = piece.current
      const bob = snapT >= 1 ? Math.sin(t * 1.4) * 0.04 : 0
      p.position.lerpVectors(PIECE_HOME, PIECE_OUT, snapT)
      p.position.y += bob
      p.rotation.set(PIECE_ROT.x * snapT, PIECE_ROT.y * snapT + (snapT >= 1 ? Math.sin(t * 0.7) * 0.08 : 0), PIECE_ROT.z * snapT)
    }

    /* ---------- cursor tilt with spring damping ---------- */
    const max = 6 * (Math.PI / 180)
    const s = spring.current
    const k = 60
    const damp = 11
    s.vx += (pointer.current.y * max - s.x) * k * d - s.vx * damp * d
    s.vy += (pointer.current.x * max - s.y) * k * d - s.vy * damp * d
    s.x += s.vx * d
    s.y += s.vy * d

    /* ---------- idle float ---------- */
    const float = clamp01((t - 1.8) / 1)
    tg.rotation.x = s.x + Math.sin(t * 0.55) * 0.03 * float
    tg.rotation.y = s.y + Math.sin(t * 0.42) * 0.07 * float
    tg.position.y = Math.sin(t * 0.95) * 0.05 * float

    /* ---------- key light tracks the pointer ---------- */
    if (light.current) {
      light.current.position.set(-2.4 + pointer.current.x * 3.6, 3.4 - pointer.current.y * 2.2, 4.5)
    }
  })

  return (
    <>
      <ambientLight intensity={0.35} color="#ffe9c9" />
      <directionalLight ref={light} position={[-2.4, 3.4, 4.5]} intensity={2.4} color="#fff1d8" />
      <directionalLight position={[3.5, 0.5, 2]} intensity={0.9} color="#e0a35c" />
      <pointLight position={[0, -2.2, 2.5]} intensity={0.6} color="#a86a35" />

      {/* studio reflections for the foil — generated, no network fetch */}
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.2} position={[-3, 3, 3]} scale={[4, 2, 1]} color="#fff1d8" />
        <Lightformer intensity={1.4} position={[4, 0, 2]} scale={[2, 5, 1]} color="#f0c27a" />
        <Lightformer intensity={0.6} position={[0, -4, 1]} rotation-x={Math.PI / 2} scale={[6, 2, 1]} color="#7a4a22" />
        <Lightformer intensity={0.8} position={[0, 2, -5]} scale={[8, 3, 1]} color="#3a2214" />
      </Environment>

      <group ref={intro}>
        <group ref={tiltGroup}>
          {/* three-quarter pose */}
          <group rotation={[-0.16, -0.48, 0.14]} position={[-0.12, 0.05, 0]}>
            {/* chocolate body, missing its top-right cell */}
            <RoundedBox
              args={[BAR_W, BAR_H - CELL_H + 0.02, BAR_D]}
              radius={0.03}
              smoothness={4}
              position={[0, -CELL_H / 2 - 0.01, 0]}
              material={assets.chocolateBody}
            />
            <RoundedBox
              args={[CELL_W + 0.02, CELL_H, BAR_D]}
              radius={0.03}
              smoothness={4}
              position={[colX[0] - 0.01, rowY[3], 0]}
              material={assets.chocolateBody}
            />
            <Squares material={assets.chocolate} skip={[1, 3]} />

            {/* wrap: gold foil underneath, printed paper sleeve on top */}
            <group ref={wrap}>
              <RoundedBox
                args={[BAR_W + 0.05, FOIL_TOP - FOIL_BOTTOM, BAR_D + SQ_D + 0.06]}
                radius={0.04}
                smoothness={4}
                position={[0, (FOIL_TOP + FOIL_BOTTOM) / 2, 0.035]}
                material={assets.foil}
              />
              <RoundedBox
                args={[BAR_W + 0.09, SLEEVE_TOP - SLEEVE_BOTTOM, BAR_D + SQ_D + 0.1]}
                radius={0.035}
                smoothness={4}
                position={[0, (SLEEVE_TOP + SLEEVE_BOTTOM) / 2, 0.035]}
                material={assets.paper}
              />
              {/* printed label on the sleeve front */}
              <mesh
                position={[0, (SLEEVE_TOP + SLEEVE_BOTTOM) / 2 - 0.02, 0.035 + (BAR_D + SQ_D + 0.1) / 2 + 0.002]}
                material={assets.labelMat}
              >
                <planeGeometry args={[BAR_W - 0.02, ((BAR_W - 0.02) * 440) / 640]} />
              </mesh>
              {/* thin gold band at the sleeve's top edge */}
              <mesh position={[0, SLEEVE_TOP - 0.05, 0.035 + (BAR_D + SQ_D + 0.1) / 2 + 0.003]} material={assets.goldBand}>
                <planeGeometry args={[BAR_W + 0.06, 0.025]} />
              </mesh>
            </group>

            {/* the snapped-off corner square */}
            <group ref={piece} position={PIECE_HOME.toArray()}>
              <RoundedBox args={[CELL_W - 0.01, CELL_H - 0.01, BAR_D]} radius={0.03} smoothness={4} material={assets.chocolateBody} />
              <RoundedBox
                args={[SQ_W, SQ_H, SQ_D]}
                radius={0.035}
                smoothness={4}
                position={[0, 0, SQ_Z]}
                material={assets.chocolate}
              />
            </group>
          </group>
        </group>
      </group>

      <ContactShadows position={[0, -1.72, 0]} opacity={0.55} scale={6} blur={2.6} far={3} resolution={512} color="#000000" />
    </>
  )
}

export function HeroBar3D({ active, onReady }: { active: boolean; onReady?: () => void }) {
  // the r3f clock starts at 0 when the canvas mounts, so the intro starts there too
  const start = 0
  const ready = useRef(false)

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 7], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
        if (!ready.current) {
          ready.current = true
          onReady?.()
        }
      }}
      style={{ pointerEvents: 'none' }}
    >
      <BarScene start={start} />
    </Canvas>
  )
}
