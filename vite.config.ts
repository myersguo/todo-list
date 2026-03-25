import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import webExtension from 'vite-plugin-web-extension';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    webExtension({
      manifest: 'public/manifest.json',
      additionalInputs: ['src/background/service-worker.ts'],
    }),
  ],
  build: {
    target: 'es2020',
    outDir: 'dist',
  },
});
