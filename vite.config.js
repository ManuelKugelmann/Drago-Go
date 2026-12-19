import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';

// base './': alle Pfade relativ. Der Deploy setzt --base pro Branch
// (main -> /Drago-Go/, dev -> /Drago-Go/dev/), siehe .github/workflows/deploy.yml.
const BUILD = new Date().toISOString().slice(0, 16).replace('T', ' ');
const VERSION = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version;

export default defineConfig(({ command }) => ({
    base: './',
    define: {
        __BUILD__: JSON.stringify(command === 'build' ? BUILD : 'dev'),
        __VERSION__: JSON.stringify(VERSION)
    },
    plugins: [
        VitePWA({
            registerType: 'autoUpdate',
            manifest: false, // eigenes public/manifest.json
            workbox: {
                cleanupOutdatedCaches: true,
                globPatterns: ['**/*.{js,css,html,ico,png,jpg,webp,svg,woff2}'],
                // Kein Navigations-Fallback: der Service Worker von Release (/Drago-Go/)
                // würde sonst auch /Drago-Go/dev/ mit der Release-Seite beantworten.
                navigateFallback: null
            },
            devOptions: { enabled: false }
        })
    ]
}));
