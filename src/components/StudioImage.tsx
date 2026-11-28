import { useEffect, useState, type Ref } from 'react'
import type { Product } from '../data/products'
import { studioUrl } from '../motion/studioArt'
import { cn } from '../lib/motion'

/**
 * A product on the studio set: the shared `.studio-set` backdrop plus the
 * generated product layer (same generator as the 3D shelf). Fills its parent.
 * `layerRef` lets a card rotate the product without moving the backdrop.
 */
export function StudioImage({
  product,
  layerRef,
  className,
}: {
  product: Product
  layerRef?: Ref<HTMLDivElement>
  className?: string
}) {
  const [src, setSrc] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    studioUrl(product).then((u) => {
      if (alive) setSrc(u)
    })
    return () => {
      alive = false
    }
  }, [product])

  return (
    <div className={cn('studio-set absolute inset-0', className)} aria-hidden>
      <div
        ref={layerRef}
        className="absolute inset-0 transition-transform duration-500"
        style={{ transformOrigin: '50% 46%', transitionTimingFunction: 'var(--ease-out-expo)' }}
      >
        {src ? (
          <img
            src={src}
            alt=""
            draggable={false}
            className="block h-full w-full object-cover"
            style={{ animation: 'studioIn .5s var(--ease-out-expo) both' }}
          />
        ) : null}
      </div>
    </div>
  )
}
