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
    // No source maps in production — without them the minified bundle can't be mapped back to readable source.
    sourcemap: false,
    cssCodeSplit: true,
    // esbuild minification renames variables, strips whitespace and removes comments, so the shipped JS is
    // not human-readable. (Frontend code can never be fully hidden — see docs/CODE-PROTECTION.md.)
    minify: 'esbuild',
    rollupOptions: {
      output: {
        // Demos and admin are split into their own chunks by React.lazy(),
        // keeping the marketing pages' JavaScript small.
        manualChunks: { react: ['react', 'react-dom'] },
      },
    },
  },
  esbuild: {
    // Drop console.* and debugger statements, and all comments, from the production build.
    drop: ['debugger'],
    pure: ['console.log', 'console.info', 'console.debug'],
    legalComments: 'none',
  },
});
