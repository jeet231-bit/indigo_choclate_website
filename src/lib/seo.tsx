import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { site } from '../data/site'

type PageMeta = { title: string; description: string; image?: string }
const MetaCtx = createContext<(m: PageMeta) => void>(() => {})
export const usePageMeta = () => useContext(MetaCtx)

const setTag = (selector: string, attr: string, value: string, create: () => HTMLElement) => {
  let el = document.head.querySelector(selector) as HTMLElement | null
  if (!el) {
    el = create()
    document.head.appendChild(el)
  }
  el.setAttribute(attr, value)
}

export function SeoProvider({ children }: { children: ReactNode }) {
  const set = (m: PageMeta) => {
    const title = m.title.includes(site.name) ? m.title : `${m.title} · ${site.name}`
    document.title = title
    setTag('meta[name="description"]', 'content', m.description, () => {
      const e = document.createElement('meta')
      e.setAttribute('name', 'description')
      return e
    })
    setTag('meta[property="og:title"]', 'content', title, () => {
      const e = document.createElement('meta')
      e.setAttribute('property', 'og:title')
      return e
    })
    setTag('meta[property="og:description"]', 'content', m.description, () => {
      const e = document.createElement('meta')
      e.setAttribute('property', 'og:description')
      return e
    })
    setTag('meta[property="og:type"]', 'content', 'website', () => {
      const e = document.createElement('meta')
      e.setAttribute('property', 'og:type')
      return e
    })
  }
  return <MetaCtx.Provider value={set}>{children}</MetaCtx.Provider>
}

/** Call inside a page component. */
export function PageMeta({ title, description, image }: PageMeta) {
  const set = usePageMeta()
  useEffect(() => {
    set({ title, description, image })
  }, [title, description, image, set])
  return null
}

export function useScrolled(threshold = 24) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])
  return scrolled
}

export function usePathname() {
  return useLocation().pathname
}

export function ArrowLink({ to, children, className = '' }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={`group inline-flex items-center gap-2 text-[0.82rem] font-semibold ${className}`}>
      <span className="link-u">{children}</span>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="transition-transform duration-500 group-hover:translate-x-1">
        <path d="M1 7h11M7.5 2.5 12 7l-4.5 4.5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    </Link>
  )
}
