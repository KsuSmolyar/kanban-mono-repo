import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:5000",
      "/ws": {
        target: "ws://localhost:5000",
        ws: true
      }
    }
  },
  build: {
    outDir: path.resolve(__dirname, "../backend/client"),
    emptyOutDir: true
  }
})
