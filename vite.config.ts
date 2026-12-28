import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Deployed at https://tilal7.github.io/muhammad-tilal-portfolio/ — base path must
// match the repo name so built asset URLs resolve correctly on GitHub Pages.
export default defineConfig({
  base: '/muhammad-tilal-portfolio/',
  plugins: [react()],
  server: {
    port: 5183,
  },
  preview: {
    port: 5183,
  },
})
