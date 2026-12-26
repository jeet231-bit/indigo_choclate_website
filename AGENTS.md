# Project notes

freecode reads this file before every change. Add anything it should always remember about this project.

## What this is
Kaaru — a demo storefront for an Indian craft chocolate brand. React 19 + Vite (vite-plus),
TypeScript, Tailwind v4 tokens, Framer Motion, Lenis, React Router. Built as a static SPA.

**It is a portfolio concept by Jeet Panchaal, not a real shop.** Keep the concept line above the header, never
take payments, never send or store form input, and never add real or real-looking business details.

## Structure
- `src/data/site.ts` — brand facts, addresses, FSSAI/GSTIN, collections, key figures.
- `src/data/products.ts` — product catalogue (this is the data layer to swap for a headless API).
- `src/store/cart.tsx` — cart + order state, localStorage persistence, placeholder analytics.
- `src/lib/motion.tsx` — Lenis, cursor, magnetic buttons, count-up, fly-to-cart, `track()`.
- `src/lib/seo.tsx` — per-page title/description/OG via `<PageMeta>`.
- `src/components/ProductArt.tsx` — hand-drawn SVG product illustrations (no stock photos).
- `public/catalogue/` — trade catalogue CSV + marketplace JSON feed (sample).

## Deployment
- Vercel. `vercel.json` lists every real route; anything else gets `404.html` with a true 404 status (made from
  `index.html` by the plugin in `vite.config.ts`). **Adding a page or product means adding its path there.**
- `/order/:id` is deliberately not listed: only the demo order finished in the same tab has a summary.
- Static build. `wrangler.jsonc`: `assets.directory = ./dist` with
  `not_found_handling = "single-page-application"` so React Router deep links work on Workers.
- `vite.config.ts` uses `base: '/'` (absolute asset URLs) — required for direct links to
  `/shop`, `/product/...`. Do not set it back to `./`.
- `index.html` carries static title, description, OG tags and favicons;
  per-page meta is applied at runtime.

## Content status
- Brand "Kaaru" and all copy and prices are fictional.
- Product illustrations are placeholders for real macro photography.
- Reviews section is intentionally empty ("Be the first to review") — do not add testimonials.

## Decisions worth keeping
- The hero pour is CSS/SVG, not WebGL. A shader rendered as a white block without a GPU and
  canvas capture was unreliable; CSS costs far less and renders identically on low-end Android.
- Custom cursor, tilt/sheen and marquee are pointer-only and disabled under
  `prefers-reduced-motion`; the pinned bean-to-bar section falls back to a static list.
- Checkout is a demo. Its last step states that no payment is taken and no order is placed; contact and
  address details are dropped there and never stored.

## Facts and placeholders (rework pass)
- Business facts live in `src/content/business.ts`, every field nullable. `null` renders nothing;
  no bracket placeholders anywhere on the public site.
- Exact process numbers live in `src/content/process.ts` behind `verified: false` and only render
  when `verified: true`. Stills are generated SVGs from `src/motion/studioStills.ts`.
- Reviewer-only labels and the "what is still empty" panel appear only with `?draft=1`
  (`src/content/draft.ts`, `src/components/DraftPanel.tsx`).
- No gold ribbon overlay any more. The one animated bar object is the hero: R3F in
  `src/motion/HeroBar3D.tsx` (full tier, dpr <= 1.5, paused off-screen), layered SVG in
  `src/motion/HeroBar2D.tsx` (lite), static SVG otherwise.
- Bean-to-bar is a sticky split (left step blocks, right sticky arch) at >= 1024px; cards below.

## Release channel
- `releaseChannel` in `src/content/business.ts` stays `'preview'`: this concept never sells anything.
