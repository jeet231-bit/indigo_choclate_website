import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite-plus'

// Social sites need absolute URLs. Fixed on purpose: the old address still works, so Vercel's own
// production-URL variable could return either one. Change it here if the domain changes.
const siteUrl = 'https://kaaru-concept.vercel.app'

let outDir = 'dist'

export default defineConfig({
  base: '/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'kaaru-static-pages',
      configResolved(config: { root: string; build: { outDir: string } }) {
        outDir = resolve(config.root, config.build.outDir)
      },
      transformIndexHtml: (html: string) => html.replaceAll('__SITE_URL__', siteUrl),
      // Vercel serves 404.html, with a real 404 status, for any address that is not
      // listed in vercel.json. It is the same app, which then shows its NotFound page.
      closeBundle() {
        copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, '404.html'))
      },
    },
  ],
  server: {
    host: process.env.HOST || '0.0.0.0',
    port: process.env.PORT ? Number(process.env.PORT) : 3000,
    strictPort: Boolean(process.env.PORT),
    allowedHosts: [process.env.FREECODE_PREVIEW_HOST || 'localhost'],
  },
})
