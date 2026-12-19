import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [
      react(),
      tailwindcss(),
      // Redirect /el-misterio-del-reloj-de-ceniciento (no trailing slash) in dev/preview
      // to match static web server directory index behavior in production.
      {
        name: 'redirect-book-subpath',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url) {
              const [pathname, query] = req.url.split('?');
              if (pathname === '/el-misterio-del-reloj-de-ceniciento') {
                res.statusCode = 301;
                res.setHeader(
                  'Location',
                  `/el-misterio-del-reloj-de-ceniciento/${query ? `?${query}` : ''}`,
                );
                res.end();
                return;
              }
            }
            next();
          });
        },
        configurePreviewServer(server) {
          server.middlewares.use((req, res, next) => {
            if (req.url) {
              const [pathname, query] = req.url.split('?');
              if (pathname === '/el-misterio-del-reloj-de-ceniciento') {
                res.statusCode = 301;
                res.setHeader(
                  'Location',
                  `/el-misterio-del-reloj-de-ceniciento/${query ? `?${query}` : ''}`,
                );
                res.end();
                return;
              }
            }
            next();
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." still resolve in production builds.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(import.meta.dirname, 'index.html'),
          relojDeCeniciento: path.resolve(
            import.meta.dirname,
            'el-misterio-del-reloj-de-ceniciento/index.html',
          ),
          privacidad: path.resolve(import.meta.dirname, 'privacidad/index.html'),
          sobreNosotros: path.resolve(import.meta.dirname, 'sobre-nosotros/index.html'),
          contacto: path.resolve(import.meta.dirname, 'contacto/index.html'),
          avisoLegal: path.resolve(import.meta.dirname, 'aviso-legal/index.html'),
          notFound: path.resolve(import.meta.dirname, '404.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
