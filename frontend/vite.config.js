import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// /api request gula backend (port 5000) e jabe
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:5000' } },
});
