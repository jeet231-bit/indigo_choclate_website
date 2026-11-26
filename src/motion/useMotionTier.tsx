import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type MotionTier = 'full' | 'lite' | 'static'

type TierInfo = {
  tier: MotionTier
  /** Why we landed here — useful for the tier badge and for QA. */
  reason: string
  dpr: number
  reduce: boolean
  webgl: boolean
  width: number
}

function detectWebGL(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2') || c.getContext('webgl')
    if (!gl) return false
    // Drop the context immediately: we only needed to know it exists.
    const lose = (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context')
    lose?.loseContext()
    return true
  } catch {
    return false
  }
}

function readSaveData(): boolean {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } }
  return Boolean(nav.connection?.saveData)
}

function detect(): TierInfo {
  const width = typeof window === 'undefined' ? 1280 : window.innerWidth
  const reduce =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const webgl = detectWebGL()
  const saveData = readSaveData()

  const nav = navigator as Navigator & { deviceMemory?: number }
  const memory = nav.deviceMemory ?? 8
  const cores = navigator.hardwareConcurrency ?? 8

  let tier: MotionTier = 'full'
  let reason = 'capable device'

  if (reduce) {
    tier = 'static'
    reason = 'reduced motion requested'
  } else if (!webgl) {
    tier = 'static'
    reason = 'no WebGL'
  } else if (saveData) {
    tier = 'static'
    reason = 'Save-Data is on'
  } else if (memory <= 4) {
    tier = 'lite'
    reason = `device memory ${memory} GB`
  } else if (cores <= 4) {
    tier = 'lite'
    reason = `${cores} CPU threads`
  } else if (width <= 768) {
    tier = 'lite'
    reason = 'narrow viewport'
  }

  return { tier, reason, dpr: tier === 'full' ? 1.5 : 1, reduce, webgl, width }
}

const TierCtx = createContext<TierInfo>({
  tier: 'lite',
  reason: 'default',
  dpr: 1,
  reduce: false,
  webgl: true,
  width: 1280,
})

export function MotionTierProvider({ children }: { children: ReactNode }) {
  // Start conservatively (lite) so the first paint never commits to heavy work.
  const [info, setInfo] = useState<TierInfo | null>(null)

  useEffect(() => {
    const update = () => {
      const next = detect()
      console.info('[motion] tier', next.tier, `(${next.reason})`)
      setInfo(next)
    }
    update()
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    mq.addEventListener('change', update)
    window.addEventListener('resize', update)
    return () => {
      mq.removeEventListener('change', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const value = useMemo(() => info ?? { tier: 'lite' as MotionTier, reason: 'detecting', dpr: 1, reduce: false, webgl: true, width: 1280 }, [info])
  return <TierCtx.Provider value={value}>{children}</TierCtx.Provider>
}

/** Returns "full" | "lite" | "static" plus the numbers behind the decision. */
export function useMotionTier() {
  return useContext(TierCtx)
}

export function useIsCoarsePointer() {
  const [coarse, setCoarse] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)')
    setCoarse(mq.matches)
    const on = () => setCoarse(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return coarse
}
