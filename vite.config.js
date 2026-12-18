import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  server: { watch: { ignored: ['**/.checks/**', '**/Koenji*.html'] } },
  // Only the live entry needs dependency analysis. The other HTML files
  // are self-contained exports and the reference viewer template.
  optimizeDeps: { entries: ['index.html'] },
  resolve: { alias: [{ find: /^three$/, replacement: 'three/webgpu' }] },
  build: { chunkSizeWarningLimit: 1300 },
})

