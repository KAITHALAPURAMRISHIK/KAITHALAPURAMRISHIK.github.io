import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

const SINGLE_MODE = 'single'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === SINGLE_MODE ? [react(), viteSingleFile()] : [react()],
  build: { outDir: mode === SINGLE_MODE ? 'dist-single' : 'dist' }
}))
