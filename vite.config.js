import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: process.env.API_PROXY_TARGET || 'http://127.0.0.1:4000',
        changeOrigin: true
      }
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          charts: ['recharts'],
          motion: ['framer-motion'],
          forms: ['react-hook-form', '@hookform/resolvers/zod', 'zod']
        }
      }
    }
  },
  test: {
    environment: 'jsdom',
    globals: true,
    // Playwright owns browser specs; Vitest must not execute them in jsdom.
    exclude: ['e2e/**', 'node_modules/**', 'dist/**']
  }
});
