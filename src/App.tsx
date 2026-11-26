import { lazy, Suspense, useEffect, useLayoutEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { CartProvider, useCart } from './store/cart'
import { CartDrawer, Header, Toast } from './components/Chrome'
import { Footer, PageWipe, Preloader } from './components/Footer'
import { DraftPanel } from './components/DraftPanel'
import { warnIfMissingFssai } from './content/business'
import { CursorProvider, SmoothScroll, scrollToTop, prefersReduced } from './lib/motion'
import { SeoProvider } from './lib/seo'
import { MotionTierProvider } from './motion/useMotionTier'
import { site } from './data/site'

import Home from './pages/Home'
const Shop = lazy(() => import('./pages/Shop'))
const ProductPage = lazy(() => import('./pages/ProductPage'))
const Gifting = lazy(() => import('./pages/Gifting'))
const Corporate = lazy(() => import('./pages/Corporate'))
const Wholesale = lazy(() => import('./pages/Wholesale'))
const Story = lazy(() => import('./pages/Story'))
const Contact = lazy(() => import('./pages/Contact'))
const Legal = lazy(() => import('./pages/Legal'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Confirmation = lazy(() => import('./pages/Confirmation'))
const Styleguide = lazy(() => import('./pages/Styleguide'))
const NotFound = lazy(() => import('./pages/NotFound'))

function ScrollManager() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    scrollToTop()
  }, [pathname])
  return null
}

function Shell() {
  const location = useLocation()
  const { toast } = useCart()
  useEffect(() => {
    document.documentElement.classList.toggle('is-light', false)
  }, [location.pathname])

  // Legally required to sell food online: shout loudly while it is missing.
  useEffect(() => {
    warnIfMissingFssai()
  }, [])

  return (
    <SeoProvider>
      <MotionTierProvider>
      <SmoothScroll />
      <CursorProvider>
        <ScrollManager />
        <Preloader />
        <PageWipe trigger={location.pathname} />
        <Header />
        <main id="main" key={location.pathname}>
          <Suspense fallback={<RouteFallback />}>
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:slug" element={<ProductPage />} />
              <Route path="/gifting" element={<Gifting />} />
              <Route path="/corporate" element={<Corporate />} />
              <Route path="/wholesale" element={<Wholesale />} />
              <Route path="/story" element={<Story />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/legal/:doc" element={<Legal />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order/:id" element={<Confirmation />} />
              <Route path="/styleguide" element={<Styleguide />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <DraftPanel />
        <CartDrawer />
        <Toast />
        {toast ? <span className="sr-only">{toast}</span> : null}
      </CursorProvider>
      </MotionTierProvider>
    </SeoProvider>
  )
}

function RouteFallback() {
  return (
    <div className="grid min-h-[70vh] place-items-center bg-cocoa">
      <div className="text-center">
        <p className="display text-[2rem] text-cream/70">{site.name}</p>
        <div className="mx-auto mt-4 h-px w-24 overflow-hidden bg-cream/15">
          <div className="h-full w-1/3 bg-gold" style={{ animation: 'loadslide 1.1s ease-in-out infinite' }} />
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Shell />
      </CartProvider>
    </BrowserRouter>
  )
}

export const motionOK = !prefersReduced()
