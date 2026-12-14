import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        assignment1: fileURLToPath(new URL('./src/assignment_1/index.html', import.meta.url)),
        assignment2: fileURLToPath(new URL('./src/assignment_2/index.html', import.meta.url)),
      },
    },
  },
})
