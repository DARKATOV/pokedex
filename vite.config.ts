import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base so the build works at darkatov.github.io/pokedex/ and anywhere else.
export default defineConfig({
  base: './',
  plugins: [react()],
})
