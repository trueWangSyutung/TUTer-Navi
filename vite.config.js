import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base: './' 使构建产物可部署在任意子路径下（如 GitHub Pages 的 /TUTer-Navi/）
export default defineConfig({
  base: './',
  plugins: [vue()],
  server: {
    port: 5173
  }
})
