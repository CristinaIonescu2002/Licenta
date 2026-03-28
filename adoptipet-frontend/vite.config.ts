import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',      // permite accesul din afara containerului
    port: 5173,           // portul pe care il expui in Docker
    strictPort: true,     // optional, evită fallback pe alt port
    watch: {
      usePolling: true,   // necesar pentru volume Docker pe Windows
    },
  },
})
