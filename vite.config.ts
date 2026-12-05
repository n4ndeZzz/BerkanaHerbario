import { defineConfig } from 'vite';

// `base` configurable para GitHub Pages u otros subdirectorios: VITE_BASE=/berkana/ npm run build
export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  server: { port: 5173, strictPort: true },
  build: { target: 'es2022', assetsInlineLimit: 0 },
});
