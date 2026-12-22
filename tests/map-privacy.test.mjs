// Guards the rule "location is never stored": no storage write in the map code may carry coordinates
// or an id built from them, unless it went through tag().
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const FILES = ['map.js', 'view/flat.js', 'view/solid.js', 'view/solid/figures.js', 'view/solid/world.js', 'view/solid/land-worker.js', 'tiles/store.js', 'view/solid/pointers.js', 'placeMarkers.js', 'camp.js', 'walk.js', 'awake.js'];
const FORBIDDEN = [/\blat\b/, /\blon\b/, /place\.key/, /spawn\.id/, /dragon\.id/, /\bme\b/];

test('nothing the map stores is keyed or filled with coordinates', () => {
    let writes = 0;
    for (const file of FILES) {
        const lines = readFileSync(new URL(`../src/map/${file}`, import.meta.url), 'utf8').split('\n');
        for (const line of lines) {
            if (!line.includes("save('") && !line.includes("update('")) continue;
            writes += 1;
            // what is passed through tag() is allowed: only the tag reaches storage
            const bare = line.replace(/tag\([^)]*\)/g, 'TAG');
            for (const pattern of FORBIDDEN) assert.ok(!pattern.test(bare), `${file}: ${line.trim()}`);
        }
    }
    assert.ok(writes >= 5, 'the storage writes of the map were found');
});
