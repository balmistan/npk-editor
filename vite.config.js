
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  base: '/editor/',
  devtools: {
    apply: 'serve',
  },
  plugins: [
    react(),
    viteSingleFile()
  ],
})

