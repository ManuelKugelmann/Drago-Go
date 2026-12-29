// The service worker: keeps the whole game on the device, so that it runs without a network, and the pieces of the map that were loaded once.
// Registered by update.js, which also decides when the page reloads. The list of files comes from the build (vite.config.js).
import { cacheNames, clientsClaim } from 'workbox-core';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { ExpirationPlugin } from 'workbox-expiration';
import { addPlugins, getCacheKeyForURL, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { keptAs } from './map/tiles/keep.js';
import { several } from './several.js';

const FILES = self.__WB_MANIFEST;
const AHEAD = 3, DAYS = 60 * 60 * 24;
const PAUSE_MS = 800, IDLE_MS = 5000, LOOK_MS = 100, AGAIN_MS = 1000;
const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });

// What the child opens just now goes first. The page says whenever it has loaded something itself (update.js): then no further file is begun for a moment, and several
// at a time only when it has been silent for longer, as it may still wait for a large file. A page that is never done with loading must not keep the game from being
// stored: when the patience is used up, one file after another is fetched without a pause.
let loaded = performance.now(), patience = 30000;
self.addEventListener('message', ({ data }) => { if (data === 'loading') loaded = performance.now(); });
const silentFor = (ms) => performance.now() - loaded >= ms;
async function pause() { for (; patience > 0 && !silentFor(PAUSE_MS); patience -= LOOK_MS) await wait(LOOK_MS); }

// Workbox fetches the files strictly one after another, and each waits for the network again: minutes until the game is complete. These few at a time come
// towards it from the end of the list; what it finds there already it does not fetch again. That everything is there before the new version takes over
// is still up to Workbox alone: a file that fails here is fetched by it, and what came before a load was broken off stays. The map, a few very large files, is left to it.
async function helpAlong() {
    const cache = await caches.open(cacheNames.precache);
    await several(FILES.filter(({ url }) => !url.startsWith('map/')).reverse(), AHEAD, async ({ url, revision }) => {
        const key = getCacheKeyForURL(url), there = () => cache.match(key);
        while (!await there() && !silentFor(IDLE_MS)) await wait(AGAIN_MS);
        if (await there()) return;
        const answer = await fetch(new Request(url, { cache: revision ? 'reload' : 'default', credentials: 'same-origin', priority: 'low' }));
        if (answer.ok && !answer.redirected) await cache.put(key, answer);
    });
}
self.addEventListener('install', (event) => event.waitUntil(helpAlong().catch(() => {}))); // whatever goes wrong here: Workbox does it alone then

addPlugins([{
    requestWillFetch: async ({ request, event }) => {
        if (event?.type !== 'install') return request;
        await pause();
        return new Request(request, { priority: 'low' });
    },
}]);

// A new worker takes over at once, so no open page can hold an update back.
self.skipWaiting();
clientsClaim();
// No cleanupOutdatedCaches(): it takes every store whose name contains the address of this worker, and that of the release (/Drago-Go/) is contained in that of
// /Drago-Go/dev/. What is outdated in our own store Workbox clears by itself.
// The start page with ?test (desk testing) is the same page: served from here, too, otherwise it comes from the web cache and can be ten minutes behind.
// No answer for other addresses on purpose: the release worker (/Drago-Go/) would otherwise answer /Drago-Go/dev/ with the release page.
precacheAndRoute(FILES, { ignoreURLParametersMatching: [/^test$/, /^games$/, /^utm_/, /^fbclid$/] });

// The map around the town comes with the game (map/town.bin). Beyond it every piece that was loaded once stays on the phone, so a place that was visited
// online is there again without a network. Oldest pieces go first when the store is full.
const TILES = 'tiles.openfreemap.org';
// where the pieces of the map are found: fresh when online, kept for offline
registerRoute(({ url }) => url.hostname === TILES && !/\.pbf$/.test(url.pathname),
    new StaleWhileRevalidate({ cacheName: 'map-style', plugins: [new ExpirationPlugin({ maxEntries: 5, maxAgeSeconds: 60 * DAYS })] }));
registerRoute(({ url }) => [TILES, 'vtod1.bayernwolke.de', 'tiles.mapterhorn.com', 'geoservices.bayern.de'].includes(url.hostname), new CacheFirst({
    cacheName: 'map-tiles',
    plugins: [{ cacheKeyWillBeUsed: keptAs }, new ExpirationPlugin({ maxEntries: 1500, maxAgeSeconds: 60 * DAYS, purgeOnQuotaError: true }), new CacheableResponsePlugin({ statuses: [200] })],
}));
