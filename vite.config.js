import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        landing: fileURLToPath(new URL('./index.html', import.meta.url)),
        app: fileURLToPath(new URL('./app.html', import.meta.url)),
        admin: fileURLToPath(new URL('./admin.html', import.meta.url)),
        plan: fileURLToPath(new URL('./v1-plan.html', import.meta.url)),
        mockups: fileURLToPath(new URL('./mockups.html', import.meta.url)),
        mockupEditorial: fileURLToPath(new URL('./mockup-editorial-premium.html', import.meta.url)),
        mockupSaas: fileURLToPath(new URL('./mockup-saas-sharp.html', import.meta.url)),
        mockupIndie: fileURLToPath(new URL('./mockup-indie-ambitious.html', import.meta.url))
      }
    }
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    strictPort: true
  }
});
