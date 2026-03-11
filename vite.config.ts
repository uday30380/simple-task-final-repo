import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    hmr: {
      timeout: 5000,
      overlay: true,
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/analytics'],
          router: ['react-router-dom'],
          charts: ['recharts'],
          icons: ['./components/Icons'], // Icons seem large based on previous file lists
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
});