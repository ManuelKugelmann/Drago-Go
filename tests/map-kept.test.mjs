// The maps that come with the game are looked for where the service worker has put them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createCacheKey } from 'workbox-precaching/utils/createCacheKey.js';
import { HOLLOW, OUTSIDE } from '../src/map/lands.js';
import { keptUnder } from '../src/map/tiles/kept.js';

test('a map is looked for under the name Workbox gives it', () => {
    globalThis.location = { href: 'https://example.org/game/sw.js' };
    const { cacheKey, url } = createCacheKey({ url: 'map/town.bin', revision: '12ab' });
    assert.equal(keptUnder(url, '12ab'), cacheKey);
});

test('the build knows the revision of every map a land reads', () => {
    const [, named] = readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8').match(/const MAPS = .*?\[([^\]]*)\]\.map/);
    for (const file of [OUTSIDE.file, OUTSIDE.houses, HOLLOW.file]) assert.ok(named.includes(`'${file}'`), file);
});
