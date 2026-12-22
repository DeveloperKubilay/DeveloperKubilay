import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  //base: '/DeveloperKubilay/',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        portfolio: fileURLToPath(new URL('./index.html', import.meta.url)),
        yks: fileURLToPath(new URL('./yks-sayaci/index.html', import.meta.url)),
      },
    },
  },
})
