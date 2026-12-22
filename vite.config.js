import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { termine } from './src/data/termineData.js'
import { CALENDAR_PATH, generateCalendarFeed } from './src/utils/calendar.js'

// Kalenderabo im Produktionsbuild und im lokalen Entwicklungsserver.
function calendarFeed() {
  return {
    name: 'calendar-feed',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url?.split('?')[0] !== CALENDAR_PATH) return next();
        if (request.method !== 'GET' && request.method !== 'HEAD') return next();
        response.setHeader('Content-Type', 'text/calendar; charset=utf-8');
        response.setHeader('Cache-Control', 'no-cache');
        response.end(request.method === 'HEAD' ? undefined : generateCalendarFeed(termine));
      });
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: CALENDAR_PATH.slice(1),
        source: generateCalendarFeed(termine),
      });
    },
  };
}

// Plugin: Hero-Hintergrundbild vorab laden via <link rel="preload">
function preloadHeroImage() {
  return {
    name: 'preload-hero-image',
    transformIndexHtml(html, ctx) {
      // Im Build: die gehashten Asset-Pfade aus dem Bundle finden
      if (ctx.bundle) {
        const heroDesktop = Object.keys(ctx.bundle).find(k => k.match(/assets\/Gesamt[^-].*\.webp$/i));
        const heroMobile = Object.keys(ctx.bundle).find(k => k.match(/assets\/Gesamt-mobile.*\.webp$/i));

        const tags = [];
        if (heroDesktop) {
          tags.push({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'image',
              type: 'image/webp',
              href: '/' + heroDesktop,
              imagesrcset: heroMobile ? `/${heroMobile} 800w, /${heroDesktop} 1920w` : undefined,
              imagesizes: heroMobile ? '100vw' : undefined,
              fetchpriority: 'high',
            },
            injectTo: 'head-prepend',
          });
        }
        return tags;
      }

      // Im Dev-Modus: direkte Pfade nutzen
      return [
        {
          tag: 'link',
          attrs: {
            rel: 'preload',
            as: 'image',
            type: 'image/webp',
            href: '/src/assets/Gesamt.webp',
            imagesrcset: '/src/assets/Gesamt-mobile.webp 800w, /src/assets/Gesamt.webp 1920w',
            imagesizes: '100vw',
            fetchpriority: 'high',
          },
          injectTo: 'head-prepend',
        },
      ];
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), preloadHeroImage(), calendarFeed()],
  build: {
    rolldownOptions: {
      output: {
        // Gleiche Chunk-Aufteilung wie bisher, über die aktuelle Rolldown-API.
        codeSplitting: {
          groups: [{
            debugName: 'vendors',
            name(id) {
              if (!id.includes('node_modules')) return null;
              if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/') || id.includes('node_modules/scheduler/')) {
                return 'vendor-react';
              }
              if (id.includes('node_modules/@vercel/analytics') || id.includes('node_modules/@vercel/speed-insights')) {
                return 'vendor-analytics';
              }
              if (id.includes('node_modules/lucide-react')) {
                return 'vendor-lucide';
              }
              return null;
            },
          }],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'lucide-react'],
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.js', 'scripts/**/*.test.js'],
  },
})
