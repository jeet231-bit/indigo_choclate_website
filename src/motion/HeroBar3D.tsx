import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'

/**
 * Hero bar — one calm object, scoped to the hero.
 *
 * Intro (~2.4s, eased): the bow loosens, the ribbon slides off, the foil opens
 * at a corner and one square of the bar tilts up to show the snap. Then an idle
 * float (±4px / ±2° over ~6s). Pointer: the bar tilts toward the cursor (max 6°,
 * spring-damped) and the key light tracks the pointer so the specular highlight
 * moves across the foil. The loose ribbon end hangs and sways with a spring.
 *
 * Full tier only. DPR ≤ 1.5, paused when the hero is off-screen.
 */

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

function BarScene({ scrollRef, start }: { scrollRef: React.MutableRefObject<number>; start: number }) {
  const group = useRef<THREE.Group | null>(null)
  const tiltGroup = useRef<THREE.Group | null>(null)
  const ribbon = useRef<THREE.Group | null>(null)
  const bow = useRef<THREE.Group | null>(null)
  const looseEnd = useRef<THREE.Group | null>(null)
  const foilLid = useRef<THREE.Group | null>(null)
  const foilCorner = useRef<THREE.Group | null>(null)
  const snapSquare = useRef<THREE.Mesh | null>(null)
  const light = useRef<THREE.DirectionalLight | null>(null)
  const { viewport, gl } = useThree()

  const target = useRef({ x: 0, y: 0 })
  const spring = useRef({ x: 0, y: 0, vx: 0, vy: 0 })
  const sway = useRef({ a: 0, v: 0 })
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  const mat = useMemo(
    () =>
      ({
        chocolate: new THREE.MeshPhysicalMaterial({
          color: '#3b1f10',
          roughness: 0.26,
          metalness: 0.12,
          clearcoat: 0.75,
          clearcoatRoughness: 0.18,
        }),
        foil: new THREE.MeshPhysicalMaterial({
          color: '#c9a45c',
          roughness: 0.19,
          metalness: 0.85,
          clearcoat: 0.55,
          clearcoatRoughness: 0.2,
          sheen: 1,
          sheenColor: '#ffe6b8',
          sheenRoughness: 0.35,
        }),
        ribbon: new THREE.MeshPhysicalMaterial({
          color: '#e2c48c',
          roughness: 0.32,
          metalness: 0.35,
          sheen: 1,
          sheenColor: '#fff2d6',
          sheenRoughness: 0.4,
          side: THREE.DoubleSide,
        }),
      }) as const,
    [],
  )
  useEffect(() => {
    const m = mat
    return () => Object.values(m).forEach((x) => x.dispose())
  }, [mat])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime - start
    const d = Math.min(0.05, delta)
    const g = group.current
    const tg = tiltGroup.current
    if (!g || !tg) return

    /* ---------- intro timeline ---------- */
    const bowT = easeOut(Math.min(1, Math.max(0, t / 0.85)))
    const slideT = easeOut(Math.min(1, Math.max(0, (t - 0.55) / 1.05)))
    const foilT = easeOut(Math.min(1, Math.max(0, (t - 1.15) / 0.95)))
    const snapT = easeOut(Math.min(1, Math.max(0, (t - 1.9) / 0.55)))

    // bow loosens: loops open and the knot relaxes
    if (bow.current) {
      const k = 1 + bowT * 0.34
      bow.current.scale.setScalar(k)
      bow.current.rotation.z = bowT * 0.22
    }
    // ribbon slides off and away
    if (ribbon.current) {
      ribbon.current.position.y = slideT * 2.9
      ribbon.current.position.x = slideT * 0.5
      ribbon.current.rotation.z = -slideT * 0.7
      ribbon.current.visible = slideT < 0.985
    }
    // foil opens at one corner
    if (foilLid.current) {
      foilLid.current.rotation.x = -foilT * 1.75
      foilLid.current.position.z = foilT * 0.16
      foilLid.current.position.y = foilT * 0.22
    }
    if (foilCorner.current) {
      foilCorner.current.rotation.y = foilT * 1.5
      foilCorner.current.rotation.z = -foilT * 0.5
    }
    // one square tilts up
    if (snapSquare.current) {
      snapSquare.current.rotation.x = -snapT * 0.62
      snapSquare.current.position.y = snapT * 0.16
      snapSquare.current.position.z = snapT * 0.1
    }

    /* ---------- cursor tilt with spring damping ---------- */
    const max = 6 * (Math.PI / 180)
    target.current.x = pointer.current.y * max
    target.current.y = pointer.current.x * max
    const s = spring.current
    const k = 62
    const damp = 11
    s.vx += (target.current.x - s.x) * k * d - s.vx * damp * d
    s.vy += (target.current.y - s.y) * k * d - s.vy * damp * d
    s.x += s.vx * d
    s.y += s.vy * d
    tg.rotation.x = s.x
    tg.rotation.y = s.y

    /* ---------- loose ribbon end sways toward the cursor ---------- */
    const sw = sway.current
    sw.v += (-pointer.current.x * 0.45 - sw.a) * 26 * d - sw.v * 5.5 * d
    sw.a += sw.v * d
    if (looseEnd.current) {
      looseEnd.current.rotation.z = -0.34 + sw.a
      looseEnd.current.rotation.x = 0.2 + pointer.current.y * 0.22
    }

    /* ---------- idle float ---------- */
    const float = t > 2.4 ? Math.min(1, (t - 2.4) / 0.8) : 0
    g.position.y = Math.sin(t * 1.05) * 0.045 * float
    g.rotation.z = Math.sin(t * 0.62) * 0.035 * float
    g.rotation.y = Math.sin(t * 0.44) * 0.06 * float

    /* ---------- specular tracks the pointer ---------- */
    if (light.current) {
      light.current.position.set(-2 + pointer.current.x * 4.2, 3.2 - pointer.current.y * 2.6, 4)
    }

    /* ---------- scrolling out of the hero ---------- */
    const scrollY = scrollRef.current
    const heroH = window.innerHeight
    const out = Math.min(1, Math.max(0, scrollY / (heroH * 0.72)))
    g.rotation.x = out * 0.42
    g.position.z = -out * 2.2
    g.position.x = out * 0.7
    const fade = 1 - out
    Object.values(mat).forEach((m) => {
      m.transparent = true
      m.opacity = fade
    })
    gl.domElement.style.opacity = String(fade)

    // keep the object centred in its own box
    void viewport
  })

  return (
    <>
      <ambientLight intensity={0.72} color="#ffe9c9" />
      <directionalLight ref={light} position={[-2, 3.2, 4]} intensity={2.6} color="#fff3dc" />
      <directionalLight position={[3, -1.4, 2.4]} intensity={0.7} color="#c98f4a" />
      <pointLight position={[0, -2.4, 2]} intensity={0.5} color="#8b5a2b" />

      <group ref={group} position={[0, -0.1, 0]}>
        <group ref={tiltGroup}>
          {/* chocolate body */}
          <RoundedBox args={[2.5, 1.5, 0.3]} radius={0.045} smoothness={4} material={mat.chocolate} />

          {/* four squares, front face */}
          {[-0.6, 0.6].map((x) =>
            [-0.35, 0.35].map((y) => (
              <RoundedBox
                key={`${x}-${y}`}
                args={[1.08, 0.6, 0.14]}
                radius={0.03}
                smoothness={3}
                position={[x, y, 0.17]}
                material={mat.chocolate}
              />
            )),
          )}

          {/* the square that tilts up to show the snap */}
          <mesh ref={snapSquare} position={[-0.6, 0.35, 0.2]} rotation={[0, 0, 0]}>
            <boxGeometry args={[1.06, 0.58, 0.12]} />
            <meshPhysicalMaterial
              color="#4a2716"
              roughness={0.24}
              metalness={0.1}
              clearcoat={0.8}
              clearcoatRoughness={0.16}
            />
          </mesh>

          {/* foil wrapper: a back shell, a front cover hinged at the top, and a peeling corner */}
          <mesh position={[0, 0, -0.3]} material={mat.foil}>
            <boxGeometry args={[2.62, 1.62, 0.1]} />
          </mesh>
          <group ref={foilLid} position={[0, 0.81, 0.34]}>
            <mesh position={[0, -0.81, 0]} material={mat.foil}>
              <boxGeometry args={[2.62, 1.62, 0.06]} />
            </mesh>
            <mesh position={[0, -0.81, 0.04]} material={mat.ribbon}>
              <planeGeometry args={[1.1, 0.4]} />
            </mesh>
          </group>
          <group ref={foilCorner} position={[1.31, 0.81, 0.34]}>
            <mesh position={[-0.4, -0.4, 0]} material={mat.foil}>
              <boxGeometry args={[0.8, 0.8, 0.06]} />
            </mesh>
          </group>

          {/* ribbon: two bands around the bar */}
          <group ref={ribbon}>
            <mesh position={[0, 0, 0]} material={mat.ribbon}>
              <boxGeometry args={[0.34, 1.66, 0.44]} />
            </mesh>
            <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mat.ribbon}>
              <boxGeometry args={[0.26, 2.62, 0.44]} />
            </mesh>

            {/* bow at the top */}
            <group ref={bow} position={[0, 0.95, 0.06]}>
              <mesh rotation={[0.2, 0.5, 0.55]} scale={[1, 0.62, 0.3]} material={mat.ribbon}>
                <torusGeometry args={[0.21, 0.07, 8, 28]} />
              </mesh>
              <mesh rotation={[0.2, -0.5, -0.55]} scale={[1, 0.62, 0.3]} material={mat.ribbon}>
                <torusGeometry args={[0.21, 0.07, 8, 28]} />
              </mesh>
              <mesh scale={[0.95, 0.72, 0.7]} material={mat.ribbon}>
                <sphereGeometry args={[0.085, 14, 10]} />
              </mesh>
            </group>
          </group>

          {/* loose ribbon end hanging from the bar */}
          <group ref={looseEnd} position={[0.44, 0.4, 0.26]} rotation={[-0.34, 0, 0.2]}>
            <mesh position={[0.02, -0.52, 0]} material={mat.ribbon}>
              <boxGeometry args={[0.16, 1.0, 0.03]} />
            </mesh>
            <mesh position={[0.06, -1.0, 0.02]} rotation={[0, 0, 0.24]} material={mat.ribbon}>
              <boxGeometry args={[0.16, 0.22, 0.03]} />
            </mesh>
          </group>
        </group>
      </group>
    </>
  )
}

export function HeroBar3D({ active, onReady }: { active: boolean; onReady?: () => void }) {
  const scrollRef = useRef(0)
  const [start] = useState(() => performance.now() / 1000)
  const ready = useRef(false)

  useEffect(() => {
    let raf = 0
    const read = () => {
      scrollRef.current = window.scrollY
      raf = 0
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 6.2], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.1
        if (!ready.current) {
          ready.current = true
          onReady?.()
        }
      }}
      style={{ pointerEvents: 'none' }}
    >
      <BarScene scrollRef={scrollRef} start={start} />
    </Canvas>
  )
}
