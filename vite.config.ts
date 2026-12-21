/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The app is served from https://<user>.github.io/Blackbird-Factory/ on GitHub Pages,
// so production builds need that sub-path as their base. Locally it runs from "/".
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/Blackbird-Factory/' : '/',
  plugins: [react()],
  test: {
    include: ['src/**/*.test.ts'],
  },
}))
