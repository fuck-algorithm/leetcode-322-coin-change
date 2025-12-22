import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/leetcode-322-coin-change/',
  // 清除HMR和模块的缓存
  server: {
    port: 17721,
    hmr: true,
    watch: {
      usePolling: true,
    },
  },
})
