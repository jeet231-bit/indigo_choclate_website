import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite-plus'

export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
  server: {
    host: process.env.HOST || '0.0.0.0',
    port: process.env.PORT ? Number(process.env.PORT) : 3000,
    strictPort: Boolean(process.env.PORT),
    allowedHosts: [process.env.FREECODE_PREVIEW_HOST || 'localhost'],
  },
})
