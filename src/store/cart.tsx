import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { products, type Product } from '../data/products'
import { site } from '../data/site'
import { lockScroll, track } from '../lib/motion'

export type CartLine = {
  key: string
  productId: string
  title: string
  subtitle: string
  price: number
  qty: number
  accent: string
  art: Product['art']
  note?: string
  custom?: { pieces: string[]; slotCount: number }
}

export type Order = {
  id: string
  lines: CartLine[]
  subtotal: number
  shipping: number
  gst: number
  total: number
  /** e.g. "Standard delivery", with the chosen date when there is one */
  delivery: string
  giftNote: string
}

type CartCtx = {
  lines: CartLine[]
  add: (product: Product, qty?: number, note?: string) => void
  addCustom: (line: Omit<CartLine, 'key'>) => void
  remove: (key: string) => void
  setQty: (key: string, qty: number) => void
  clear: () => void
  count: number
  subtotal: number
  shipping: number
  total: number
  gstIncluded: number
  freeShippingGap: number
  isOpen: boolean
  openDrawer: () => void
  closeDrawer: () => void
  toast: string | null
  order: Order | null
  placeOrder: (o: Order) => void
}

const Ctx = createContext<CartCtx | null>(null)

const LS_KEY = 'kaaru-cart-v1'
/** The finished demo order, kept for this tab only. Holds no contact or address details. */
const ORDER_KEY = 'kaaru-demo-order'

const shippingFor = (subtotal: number) => (subtotal === 0 || subtotal >= site.freeShippingThreshold ? 0 : 99)

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => {
    try {
      const raw = localStorage.getItem(LS_KEY)
      return raw ? (JSON.parse(raw) as CartLine[]) : []
    } catch {
      return []
    }
  })
  const [isOpen, setIsOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [order, setOrder] = useState<Order | null>(() => {
    try {
      const raw = sessionStorage.getItem(ORDER_KEY)
      return raw ? (JSON.parse(raw) as Order) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(lines))
  }, [lines])

  useEffect(() => {
    if (!isOpen) return
    lockScroll(true)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      lockScroll(false)
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const add = useCallback((product: Product, qty = 1, note?: string) => {
    setLines((prev) => {
      const key = `${product.id}${note ? `::${note}` : ''}`
      const found = prev.find((l) => l.key === key)
      if (found) return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l))
      return [
        ...prev,
        {
          key,
          productId: product.id,
          title: product.title,
          subtitle: product.subtitle,
          price: product.price,
          qty,
          accent: product.accent,
          art: product.art,
          note,
        },
      ]
    })
    track('add_to_cart', { item_id: product.id, item_name: product.title, value: product.price * qty, currency: 'INR' })
    setToast(`${product.title} added to your box`)
  }, [])

  const addCustom = useCallback((line: Omit<CartLine, 'key'>) => {
    const key = `custom-${Date.now()}`
    setLines((prev) => [...prev, { ...line, key }])
    track('add_to_cart', { item_id: 'custom-box', item_name: line.title, value: line.price, currency: 'INR' })
    setToast('Your custom box is in the cart')
  }, [])

  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.key !== key)), [])
  const setQty = useCallback(
    (key: string, qty: number) =>
      setLines((prev) => (qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty } : l)))),
    [],
  )
  const clear = useCallback(() => setLines([]), [])

  const subtotal = useMemo(() => lines.reduce((s, l) => s + l.price * l.qty, 0), [lines])
  const shipping = shippingFor(subtotal)
  const total = subtotal + shipping
  const gstIncluded = Math.round((subtotal * site.gstRate) / (1 + site.gstRate))
  const count = lines.reduce((s, l) => s + l.qty, 0)

  const value: CartCtx = {
    lines,
    add,
    addCustom,
    remove,
    setQty,
    clear,
    count,
    subtotal,
    shipping,
    total,
    gstIncluded,
    freeShippingGap: Math.max(0, site.freeShippingThreshold - subtotal),
    isOpen,
    openDrawer: () => setIsOpen(true),
    closeDrawer: () => setIsOpen(false),
    toast,
    order,
    placeOrder: (o) => {
      setOrder(o)
      try {
        sessionStorage.setItem(ORDER_KEY, JSON.stringify(o))
      } catch {
        /* private mode: the summary just won't survive a refresh */
      }
      setLines([])
      setIsOpen(false)
    },
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart must be used inside CartProvider')
  return c
}

export const cartProduct = (line: CartLine) => products.find((p) => p.id === line.productId)
