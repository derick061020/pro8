import { defineConfig, mergeConfig } from 'vite'
import base from './vite.config.js'
const b = typeof base === 'function' ? await base({ command: 'build', mode: 'production' }) : base
export default mergeConfig(b, defineConfig({
  build: { minify: false, cssMinify: false, reportCompressedSize: false, rollupOptions: { maxParallelFileOps: 1 } },
}))
