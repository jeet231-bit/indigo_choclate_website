import { Link } from 'react-router-dom'
import ProductArt from '../components/ProductArt'
import { PageMeta } from '../lib/seo'

export default function NotFound() {
  return (
    <>
      <PageMeta title="Page not found" description="That page has moved or never existed." />
      <div className="relative grid min-h-[86vh] place-items-center overflow-hidden bg-cocoa pad-x">
        <div className="pointer-events-none absolute -right-16 top-1/4 h-[320px] w-[320px] opacity-25">
          <ProductArt art="bar" accent="#C9A45C" />
        </div>
        <div className="relative max-w-[520px] text-center">
          <p className="eyebrow">404</p>
          <h1 className="display mt-3 text-[clamp(2.4rem,6vw,4.4rem)] leading-[0.94]">
            This one melted
            <br />
            <em className="em">away.</em>
          </h1>
          <p className="mx-auto mt-4 max-w-[36ch] text-[0.9rem] leading-relaxed text-milk/60">
            The page you were looking for is not here. The chocolate, however, still is.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn">Back home</Link>
            <Link to="/shop" className="btn btn-outline">Shop chocolate</Link>
          </div>
        </div>
      </div>
    </>
  )
}
