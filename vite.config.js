import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

// base './': all paths relative. The deploy sets --base per branch
// (main -> /Drago-Go/, dev -> /Drago-Go/dev/), see .github/workflows/deploy.yml.
const BUILD = new Date().toISOString().slice(0, 16).replace('T', ' ');
// The commit this build was made from: its time (UTC) and short name, shown on the start screen. Without git
// (a source archive) the build time stands in.
function commitStamp() {
    try {
        const [seconds, hash] = execSync('git log -1 --format=%ct,%h', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim().split(',');
        return `${new Date(Number(seconds) * 1000).toISOString().slice(0, 16).replace('T', ' ')} · ${hash}`;
    } catch {
        return BUILD;
    }
}
const VERSION = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version;

export default defineConfig(({ command }) => ({
    base: './',
    define: {
        __BUILD__: JSON.stringify(command === 'build' ? commitStamp() : 'dev'),
        __VERSION__: JSON.stringify(VERSION)
    },
    // Other sessions work in worktrees inside this folder: their saves must not reload the page here.
    server: { watch: { ignored: ['**/.worktrees/**', '**/.claude/**', '**/devlog/**', '**/dist/**'] } },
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
                globPatterns: ['**/*.{js,mjs,css,html,ico,png,jpg,webp,svg,woff2}', 'art/dragons/rig/*.json'],
                globIgnores: ['art/puppets/**'], // a dragon on trial (src/dragons/puppet/), not in the game yet
                // No navigation fallback: the release service worker (/Drago-Go/) would
                // otherwise answer /Drago-Go/dev/ with the release page.
                navigateFallback: null,
                // The start page with ?test (desk testing) is the same page: serve it from the precache too,
                // otherwise it comes from the web cache and can be ten minutes behind.
                ignoreURLParametersMatching: [/^test$/, /^games$/, /^map[23]d$/, /^utm_/, /^fbclid$/],
                // The map: every piece that was loaded once stays on the phone, so a place that was visited online
                // is there again without a network. Oldest pieces go first when the store is full.
                runtimeCaching: [
                    {
                        // the description of the map, its signs and letters: fresh when online, kept for offline
                        urlPattern: ({ url }) => url.hostname === 'tiles.openfreemap.org' && !/.pbf$/.test(url.pathname),
                        handler: 'StaleWhileRevalidate',
                        options: { cacheName: 'map-style', expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 60 } }
                    },
                    {
                        urlPattern: ({ url }) => ['tiles.openfreemap.org', 'vtod1.bayernwolke.de', 'tiles.mapterhorn.com', 'geoservices.bayern.de'].includes(url.hostname),
                        handler: 'CacheFirst',
                        options: {
                            cacheName: 'map-tiles',
                            expiration: { maxEntries: 1500, maxAgeSeconds: 60 * 60 * 24 * 60, purgeOnQuotaError: true },
                            cacheableResponse: { statuses: [200] }
                        }
                    }
                ]
            },
            devOptions: { enabled: false }
        })
    ]
}));
