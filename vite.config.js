import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import fs from 'fs'

// swisseph-wasm fetches unhashed assets/swisseph.wasm and assets/swisseph.data at runtime,
// whereas Vite hashes them in dist/assets/. Copy the unhashed copies on every build.
function copySwissephAssets() {
  return {
    name: 'copy-swisseph-assets',
    closeBundle() {
      const srcDir = path.resolve(__dirname, 'node_modules/swisseph-wasm/wsam')
      const outDir = path.resolve(__dirname, 'dist/assets')
      fs.mkdirSync(outDir, { recursive: true })
      for (const file of ['swisseph.wasm', 'swisseph.data']) {
        const src = path.join(srcDir, file)
        const dest = path.join(outDir, file)
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, dest)
        }
      }
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/panchaangam-viz/',
  plugins: [react(), copySwissephAssets()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  optimizeDeps: {
    exclude: ['swisseph-wasm']
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          // Split heavy deps into separate parallel-loaded chunks
          'three': ['three', '@react-three/fiber', '@react-three/drei'],
          'react-vendor': ['react', 'react-dom'],
          'ui': [
            '@radix-ui/react-popover',
            '@radix-ui/react-slider',
            '@radix-ui/react-tooltip',
            'lucide-react',
            'date-fns',
          ],
        }
      }
    }
  }
})
