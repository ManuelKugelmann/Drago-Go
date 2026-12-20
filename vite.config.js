import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';

// base './': all paths relative. The deploy sets --base per branch
// (main -> /Drago-Go/, dev -> /Drago-Go/dev/), see .github/workflows/deploy.yml.
const BUILD = new Date().toISOString().slice(0, 16).replace('T', ' ');
const VERSION = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version;

export default defineConfig(({ command }) => ({
    base: './',
    define: {
        __BUILD__: JSON.stringify(command === 'build' ? BUILD : 'dev'),
        __VERSION__: JSON.stringify(VERSION)
    },
    // The map library is one big chunk, loaded only when the map opens.
    build: { chunkSizeWarningLimit: 1200 },
    plugins: [
        VitePWA({
            // The worker takes over at once; src/main.js registers it and decides when the page reloads.
            registerType: 'autoUpdate',
            injectRegister: false,
            manifest: false, // own public/manifest.json
            workbox: {
                cleanupOutdatedCaches: true,
                // A new worker takes over at once, so no open page can hold an update back.
                skipWaiting: true,
                clientsClaim: true,
                // mjs: the MapLibre worker.
                globPatterns: ['**/*.{js,mjs,css,html,ico,png,jpg,webp,svg,woff2}'],
                // No navigation fallback: the release service worker (/Drago-Go/) would
                // otherwise answer /Drago-Go/dev/ with the release page.
                navigateFallback: null,
                // The start page with ?test (desk testing) is the same page: serve it from the precache too,
                // otherwise it comes from the web cache and can be ten minutes behind.
                ignoreURLParametersMatching: [/^test$/, /^utm_/, /^fbclid$/]
            },
            devOptions: { enabled: false }
        })
    ]
}));
