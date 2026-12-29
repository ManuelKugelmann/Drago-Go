import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// base './': all paths relative. The deploy sets --base per branch
// (main -> /Drago-Go/, dev -> /Drago-Go/dev/), see .github/workflows/deploy.yml.
/** The folder of this file, with slashes on every system. */
const ROOT = fileURLToPath(new URL('.', import.meta.url)).replaceAll('\\', '/').replace(/\/$/, '');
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
    // Other sessions work in worktrees inside this folder: their saves must not reload the page here. Only those below this
    // very folder: a server that is started in a worktree has to see its own.
    server: { watch: { ignored: ['.worktrees', '.claude', 'devlog', 'dist'].map((folder) => `${ROOT}/${folder}/**`) } },
    // The map with its 3D library is one big chunk, loaded only when the map opens.
    build: { chunkSizeWarningLimit: 1200 },
    plugins: [
        VitePWA({
            // The worker takes over at once; src/main.js registers it and decides when the page reloads.
            registerType: 'autoUpdate',
            injectRegister: false,
            manifest: false, // own public/manifest.json
            strategies: 'injectManifest',
            srcDir: 'src',
            filename: 'sw.js', // src/sw.js: how the files are kept, and the pieces of the map
            injectManifest: {
                globPatterns: ['**/*.{js,css,html,ico,png,jpg,webp,svg,woff2}', 'art/dragons/rig/*.json', 'art/dragons/form/*-coarse.{json,bin}', 'art/kit/kit.json', 'art/deep/*.json', 'map/{town,hollow}.bin'],
                // the map of the area is one large file (scripts/area/), that of the hollow world a small one; everything else stays far below
                maximumFileSizeToCacheInBytes: 10_000_000,
                globIgnores: [
                    'art/dragons/{quarter,heads}/**', // heads turned to the child, no kind uses them (src/data/dragonTurnedFaces.js)
                    'art/game-{articles,compare,pyramid,sentence}.webp', 'art/things/scaffold.webp', // these games stand in other places now
                    'art/puppets/**', // a dragon on trial (src/dragons/puppet/), not in the game yet
                    'art/dragons/form/!(*-coarse).*', // the bodies on the page ?form; the coarse ones walk on the map
                    'art/dragons/form/*-painted*' // painted over, a sample: only with ?painted (src/data/dragonForms.js)
                ]
            },
            devOptions: { enabled: false }
        })
    ]
}));
