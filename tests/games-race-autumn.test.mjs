import { test } from 'node:test';
import assert from 'node:assert/strict';
import { turnLeaves } from '../src/games/race/autumn.js';

test('green leaves turn warm and keep their light and dark, wood and stone stay', () => {
    const turned = (...rgb) => [...turnLeaves(Uint8ClampedArray.from([...rgb, 255]))];
    for (const leaf of [[60, 110, 50], [120, 170, 70], [190, 215, 90]]) { const [r, g, b, a] = turned(...leaf); assert.ok(r > g && g > b && a === 255, `${leaf}: ${r} ${g} ${b}`); }
    assert.ok(turned(190, 215, 90)[0] > turned(60, 110, 50)[0]);
    for (const other of [[110, 78, 58], [128, 128, 128], [40, 30, 34]]) assert.deepEqual(turned(...other), [...other, 255]);
});
