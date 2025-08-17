import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Load environment variables manually if needed
import { loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ''); // Load env variables

  return {
    server: {
      proxy: {
        '/api': env.VITE_BACKEND_PROXY_URL || 'http://localhost:5000', // Use env variable with fallback
      },
    },
    plugins: [react(), tailwindcss()],
  };
});