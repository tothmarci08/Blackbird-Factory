/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the app from https://<user>.github.io/Blackbird-Factory/,
// so every build uses that sub-path. Locally it is http://localhost:5173/Blackbird-Factory/.
export default defineConfig({
  base: '/Blackbird-Factory/',
  plugins: [react()],
  test: {
    include: ['src/**/*.test.ts'],
  },
})
