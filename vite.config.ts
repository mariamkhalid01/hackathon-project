import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vite';

// Nothing from the environment is inlined into the bundle: the app is fully
// client-side, so any value defined here would be public.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {'@': fileURLToPath(new URL('./src', import.meta.url))},
  },
  server: {
    // HMR is disabled in AI Studio via the DISABLE_HMR env var, to prevent
    // flickering while an agent edits files.
    hmr: process.env.DISABLE_HMR !== 'true',
  },
});
