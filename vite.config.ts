import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: '',
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // Trình duyệt hiện đại: bỏ polyfill modulepreload, code gọn hơn
    modulePreload: { polyfill: false },
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        // Vue tách chunk riêng: tên file có hash, trình duyệt cache lâu,
        // sửa app không phải tải lại Vue. Editor/landing tự tách nhờ lazy import.
        manualChunks: { vue: ['vue'] },
      },
    },
  },
})
