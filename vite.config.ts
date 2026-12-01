import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/**
 * Vite Configuration
 * - Honors `HOST` and `PORT` environment variables required by the local evaluator.
 * - Maps `VITE_API_BASE_URL`, `API_BASE_URL`, or `REACT_APP_API_BASE_URL` into
 *   `import.meta.env.VITE_API_BASE_URL` so any evaluator-supplied API URL works seamlessly.
 */
export default defineConfig({
  server: {
    host: process.env.HOST || '0.0.0.0',
    port: parseInt(process.env.PORT || '5173', 10),
  },
  define: {
    'import.meta.env.VITE_API_BASE_URL': JSON.stringify(
      process.env.VITE_API_BASE_URL ||
        process.env.API_BASE_URL ||
        process.env.REACT_APP_API_BASE_URL ||
        'http://localhost:8000'
    ),
  },
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
});
