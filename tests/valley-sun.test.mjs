// The magic sun of the hollow world by night: a piece of the far painting that keeps the light of the day.
import test from 'node:test';
import assert from 'node:assert/strict';
import { coverOf } from '../src/ambient/timing.js';
import { BACKDROPS } from '../src/data/backdrops.js';
import { LIGHTS } from '../src/data/light.js';
import { blend } from '../src/map/three/sunlit.js';
import { dayAt, pieceOf, sunlight } from '../src/parallax/valleySun.js';

test('its light grows less to all sides and is gone where its piece ends', () => {
    const all = Array.from({ length: 21 }, (_, i) => dayAt(i / 20));
    assert.equal(all[0], 1);
    assert.equal(all.at(-1), 0);
    all.forEach((one, i) => assert.ok(i === 0 || one < all[i - 1], `${i}`));
    assert.ok(all[19] < 0.02, 'no edge is seen');
});

test('it shines by night only, and comes softly after dusk', () => {
    const magic = (dark) => blend(dark, (name) => LIGHTS[name]).magic;
    assert.deepEqual(['day', 'dusk'].map(magic), [0, 0]);
    assert.ok(magic(1.5) > 0.2 && magic(1.5) < magic('night') && magic('night') < 1);
    assert.equal(sunlight({ width: 10, height: 10 }, BACKDROPS.forest.sun, 0), null);
});

test('its piece lies round the sun of the painting, most of it inside', () => {
    for (const [land, { sun }] of Object.entries(BACKDROPS)) {
        const { left, top, width, height } = pieceOf(sun);
        assert.ok(Math.abs(left + width / 2 - sun.at[0]) < 1e-9 && Math.abs(top + height / 2 - sun.at[1]) < 1e-9, land);
        assert.ok(left >= 0 && left + width <= 1 && top >= 0 && top + height <= 1, land);
    }
});

test('a high window shows another band of a painting', () => {
    const [painting, window] = [[2944, 896], [360, 640]], middle = coverOf(painting, ...window), aside = coverOf(painting, ...window, 1, 0.475);
    assert.equal(middle.left, (360 - 2944 * middle.scale) / 2);
    assert.ok(aside.left > middle.left && aside.left < 0);
    assert.equal(aside.top, 0);
});
