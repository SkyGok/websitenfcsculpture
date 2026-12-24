import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/', // ← use '/' since you'll have a custom domain
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      input: {
        main: 'index.html',
        tasarla: 'tasarla/index.html', // the sculpture designer, at /tasarla/
        gizlilik: 'gizlilik/index.html', // how we use customers' files, at /gizlilik/
      },
    },
  },
})
