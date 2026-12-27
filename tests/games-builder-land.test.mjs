// Brückenbauer: the painted lands fit the bridge.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LANDSCAPE } from '../src/games/builder/landscape.js';
import { BENDS, partsFor } from '../src/games/builder/parts.js';
import { SHEET } from '../src/games/builder/painted.js';
import { themeFor } from '../src/games/builder/themes.js';

function sizeOf(name) { // the VP8X header holds width and height less one
    const bytes = readFileSync(new URL(`../public/art/builder/${name}.webp`, import.meta.url)), size = (at) => 1 + bytes.readUIntLE(at, 3);
    assert.equal(bytes.toString('latin1', 12, 16), 'VP8X', name);
    return [size(24), size(27)];
}

test('every land has its back, its pairs of banks and its single pieces, as large as the game expects them', () => {
    const { wide, high, bank } = LANDSCAPE;
    for (const land of ['forest', 'water', 'ice', 'desert', 'fire', 'mountain', 'sky']) {
        const { painted, river, bends } = themeFor(land);
        assert.ok(bends.length && bends.every((bend) => BENDS.includes(bend)), land);
        assert.equal(painted, land);
        assert.match(river, /^#[0-9a-f]{6}$/, land); // what the painted river goes over into
        assert.deepEqual(sizeOf(`back-${land}`), [wide, high], land);
        for (const bend of bends) for (const side of ['left', 'right']) {
            const [across, down] = sizeOf(`bank-${land}-${bend}-${side}`);
            assert.equal(down, bank.high, `${land} ${bend} ${side}`);
            assert.ok(across > bank.least - 60 && across < wide, `${land} ${bend} ${side}: ${across}`); // from its outer end to its headland, at the least to the gap
        }
        assert.deepEqual(sizeOf(`land-${land}`), [SHEET.wide, SHEET.high], land);
    }
});

test('any left bank with any right one, but never two headlands that close the river; the next bridge stands between other banks', () => {
    let number = 0;
    const random = () => (number = (number * 16807 + 11) % 2147483647) / 2147483647, seen = new Set();
    for (let round = 0, last = null; round < 200; round++) {
        const parts = partsFor(random, BENDS, last), pair = parts.left + parts.right;
        assert.notEqual(pair, 'rl');
        assert.notEqual(pair, last && last.left + last.right);
        assert.ok(parts.from >= 0 && parts.from < 1);
        seen.add(pair);
        last = parts;
    }
    assert.equal(seen.size, 3);
    const only = partsFor(random, ['l'], { left: 'l', right: 'l' });
    assert.equal(only.left + only.right, 'll', 'a land with one pair of banks keeps it');
});
