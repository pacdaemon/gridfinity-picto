import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

export default defineConfig({
  base: '/gridfinity-picto/',
  plugins: [svelte()],
  optimizeDeps: {
    exclude: ['manifold-3d'],
  },
})
