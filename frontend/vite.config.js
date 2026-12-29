import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

// Stops a Vercel production build that would publish a site with no working API address.
function checkApiUrl(mode) {
  if (process.env.VERCEL_ENV !== 'production') return;
  const value = loadEnv(mode, process.cwd(), 'VITE_').VITE_API_URL ?? '';
  if (!/^https:\/\/(?!localhost\b|127\.)[^/\s]+\/api\/?$/.test(value)) {
    throw new Error('Set VITE_API_URL in Vercel to the Render address followed by /api, for example https://YOUR-API.onrender.com/api');
  }
}

export default defineConfig(({ mode }) => {
  checkApiUrl(mode);
  return {
    plugins: [react()],
    server: { port: 5173, strictPort: true },
    preview: { port: 5173, strictPort: true },
  };
});
