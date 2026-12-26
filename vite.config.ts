import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite-plus'

// Social sites need absolute image URLs. Vercel provides the production domain at
// build time, so renaming the project updates these on the next deploy.
const siteUrl = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'indigo-choclate-website.vercel.app'}`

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
