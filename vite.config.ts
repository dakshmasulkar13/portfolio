import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The portrait scene (three + react-three-fiber) is loaded with a dynamic import,
// so it lands in its own chunk and never blocks the first paint.
export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1000,
  },
});
