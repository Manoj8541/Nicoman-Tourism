import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'preserve-query-redirect',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const rawUrl = req.url || '';
          const [pathname, search] = rawUrl.split('?');
          if (pathname === '/book') {
            res.writeHead(301, {
              Location: `/book/${search ? '?' + search : ''}`,
            });
            return res.end();
          }
          if (pathname === '/' && search) {
            res.writeHead(302, {
              Location: `/book/?${search}`,
            });
            return res.end();
          }
          next();
        });
      },
    },
  ],
  base: '/book/',
  server: {
    port: 5174,
  },
});
