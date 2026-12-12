import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    include: ['chessiro-canvas'],
  },
  server: {
    port: 4710,
    host: '127.0.0.1',
    strictPort: true,
  },
  preview: {
    port: 4710,
    host: '127.0.0.1',
  },
});
