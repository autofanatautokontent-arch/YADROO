import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' lets the built dist/ folder open from any path (GitHub Pages, a subfolder, etc.)
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { chunkSizeWarningLimit: 1500 }
});
