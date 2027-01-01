import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Large libraries get files of their own, which load in parallel and stay cached between releases.
const packages = (...names) => new RegExp(`[\\\\/]node_modules[\\\\/](${names.join('|')})[\\\\/]`)

export default defineConfig({
  base: '/panchaangam-viz/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  optimizeDeps: {
    exclude: ['swisseph-wasm'], // it finds its .wasm and .data files relative to itself
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-vendor', test: packages('react', 'react-dom', 'scheduler'), priority: 2 },
            { name: 'three', test: packages('three', '@react-three'), priority: 1 },
          ],
        },
      },
    },
  },
})
