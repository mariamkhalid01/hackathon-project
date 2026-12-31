import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';
import {MODEL_CACHE} from './src/services/pwa/cameraModel';

// Nothing from the environment is inlined into the bundle: the app is fully
// client-side, so any value defined here would be public.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // A new version waits until the learner agrees, so it never interrupts a question.
      registerType: 'prompt',
      injectRegister: false,
      // Lets the manifest load on preview deployments that need a sign-in cookie.
      useCredentials: true,
      manifest: {
        id: '/',
        name: 'Deutsch Lens',
        short_name: 'Deutsch Lens',
        description: 'Discover German in the world around you.',
        lang: 'en',
        start_url: '/',
        display: 'standalone',
        theme_color: '#ffd21f',
        background_color: '#ffd21f',
        categories: ['education'],
        icons: [
          {src: 'icon-192.png', sizes: '192x192', type: 'image/png'},
          {src: 'icon-512.png', sizes: '512x512', type: 'image/png'},
          {src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable'},
        ],
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,svg,png,woff2}'],
        // Letters that neither German, English nor Arabic uses.
        globIgnores: ['**/*-vietnamese-*', '**/*-latin-ext-*', '**/*-extra-*'],
        cleanupOutdatedCaches: true,
        runtimeCaching: [{
          urlPattern: /^https:\/\/storage\.googleapis\.com\/tfjs-models\//,
          handler: 'CacheFirst',
          options: {cacheName: MODEL_CACHE, cacheableResponse: {statuses: [200]}},
        }],
      },
    }),
  ],
  resolve: {
    alias: {'@': fileURLToPath(new URL('./src', import.meta.url))},
  },
  server: {
    // HMR is disabled in AI Studio via the DISABLE_HMR env var, to prevent
    // flickering while an agent edits files.
    hmr: process.env.DISABLE_HMR !== 'true',
  },
});
