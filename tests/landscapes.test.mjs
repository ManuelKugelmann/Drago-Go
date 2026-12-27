// The adventure's places as painted landscapes: everywhere the dragon can walk, and at everything it can meet, the ground is known and in the picture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { FINALE, ISLANDS } from '../src/data/islands.js';
import { LANDSCAPES } from '../src/data/landscapes.js';

const NOT_WALKED = '~TR'; // sea and rock wall, trees and stalagmites, rocks; '=' is a river, or dark water

for (const [id, { unit, away, cell, up, spots }] of Object.entries(LANDSCAPES)) {
    const { rows } = [...ISLANDS, FINALE].find((level) => level.id === id);
    /** Where a point is seen, as shares of the picture. */
    const share = ([x, y, z]) => [0.5 + (x * away) / (away - z) / unit[0], 0.5 - (y * away) / (away - z) / unit[1]];

    test(`${id}: every square one walks on has its ground in the picture`, () => {
        assert.equal(spots.length, rows.length);
        rows.forEach((row, r) => [...row].forEach((sign, c) => {
            if (NOT_WALKED.includes(sign) || sign === '=') return;
            const spot = spots[r][c];
            assert.ok(spot, `${sign} at ${c},${r}`);
            const [u, v] = share(spot), [, over] = share(spot.map((from, i) => from + up[i] * cell));
            assert.ok(u > 0.03 && u < 0.97 && over > 0.03 && v < 0.97, `${sign} at ${c},${r}: ${u.toFixed(2)} ${v.toFixed(2)}`);
        }));
    });

    test(`${id}: what lies further down in the level is nearer to the eye, and two squares never fall together`, () => {
        for (let r = 1; r < rows.length; r++) for (let c = 0; c < rows[r].length; c++) if (spots[r][c] && spots[r - 1][c]) assert.ok(spots[r][c][2] > spots[r - 1][c][2] && share(spots[r][c])[1] > share(spots[r - 1][c])[1], `${c},${r}`);
        for (const row of spots) for (let c = 1; c < row.length; c++) if (row[c] && row[c - 1]) assert.ok(row[c][0] - row[c - 1][0] > cell * 0.6);
        assert.ok(Math.abs(Math.hypot(...up) - 1) < 0.001);
    });

    test(`${id}: painting and relief are there`, () => {
        assert.ok(existsSync(new URL(`../public/art/deep/place-${id}.webp`, import.meta.url)));
        assert.ok(JSON.parse(readFileSync(new URL(`../public/art/deep/place-${id}.json`, import.meta.url), 'utf8')));
    });
}
