import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    // In dev, forward API calls to the Node status server (`npm run server`)
    proxy: { '/api': 'http://localhost:3001' },
  },
})
