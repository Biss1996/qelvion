import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const API_PORT = process.env.PORT || 8787;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': `http://localhost:${API_PORT}`,
      '/sitemap.xml': `http://localhost:${API_PORT}`,
      '/robots.txt': `http://localhost:${API_PORT}`,
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        // Demos and admin are split into their own chunks by React.lazy(),
        // keeping the marketing pages' JavaScript small.
        manualChunks: { react: ['react', 'react-dom'] },
      },
    },
  },
});
