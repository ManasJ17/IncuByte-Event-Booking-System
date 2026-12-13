import { defineConfig } from 'vite';
import { loadEnv } from 'vite';
import path from 'node:path';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const projectEnv = loadEnv(mode, path.resolve(process.cwd(), '..'), '');
  const apiUrl = process.env.VITE_API_URL || projectEnv.VITE_API_URL ||
    `http://localhost:${projectEnv.PORT || 4000}/api`;
  return {
    plugins: [react()],
    define: { 'import.meta.env.VITE_API_URL': JSON.stringify(apiUrl) },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
      coverage: { reporter: ['text', 'html'] }
    },
    server: {
      host: '0.0.0.0',
      port: Number(process.env.VITE_PORT || 5173),
      strictPort: true
    }
  };
});
