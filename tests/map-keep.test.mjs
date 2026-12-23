// Map pieces that were fetched once are found again without a network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFrame } from '../src/map/tiles/frame.js';
import { keptAs } from '../src/map/tiles/keep.js';
import { createTileStore } from '../src/map/tiles/store.js';

test('a piece is kept without the day of the map it comes from', async () => {
    const under = (url) => keptAs({ request: { url } });
    const old = await under('https://tiles.openfreemap.org/planet/20260101_080001_pt/14/10/20.pbf');
    assert.equal(old, await under('https://tiles.openfreemap.org/planet/20260108_080001_pt/14/10/20.pbf'));
    assert.notEqual(old, await under('https://tiles.openfreemap.org/planet/20260101_080001_pt/14/10/21.pbf'));
    const height = 'https://tiles.mapterhorn.com/12/10/20.webp';
    assert.equal(await under(height), height);
    // it is written into the service worker as text and must stand on its own there
    assert.equal(await new Function(`return ${keptAs}`)()({ request: { url: height } }), height);
});

test('what is here is asked for once more when a service worker has come, what is missing is not', async (t) => {
    const asked = [];
    t.mock.method(globalThis, 'fetch', async (address) => {
        asked.push(address);
        if (asked.length === 1) throw new Error('no network');
        return { ok: true, status: 200, arrayBuffer: async () => new ArrayBuffer(1) };
    });
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const place = { lat: 48, lon: 11 }, there = [];
    const store = createTileStore({ template: async () => 'map/{z}/{x}/{y}', zoom: 14, decode: () => [], frame: createFrame(place), onTile: (tile) => there.push(`map/14/${tile.x}/${tile.y}`) });
    store.around(place.lat, place.lon, 1500);
    await new Promise(setImmediate);
    const before = asked.length;
    assert.ok(there.length >= 1 && there.length === before - 1);
    store.again();
    await new Promise(setImmediate);
    assert.deepEqual(asked.slice(before).sort(), there.sort());
    assert.equal(there.length, before - 1, 'nothing is built twice');
});
