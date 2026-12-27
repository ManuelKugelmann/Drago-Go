// The trees on the banks of the bridge (src/games/builder/groves.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { GORGE, ROAD } from '../src/games/builder/eye.js';
import { GROVES } from '../src/games/builder/groves.js';
import { themeFor } from '../src/games/builder/themes.js';

test('every land has a grove on both banks: behind the road, before the far edge, never the same picture side by side', () => {
    for (const land of ['forest', 'water', 'ice', 'desert', 'fire', 'mountain', 'sky']) {
        const grove = GROVES[themeFor(land).painted];
        assert.match(grove.light, /^#[0-9a-f]{6}$/, land);
        for (const side of ['left', 'right']) {
            const trees = [...grove[side]].sort(([, a], [, b]) => a - b);
            assert.ok(trees.length >= 4, `${land} ${side}`);
            for (const [name, out, back, size] of trees) {
                assert.ok(existsSync(new URL(`../public/art/${name.includes('/') ? name : `sprites/${name}`}.webp`, import.meta.url)), name);
                assert.ok(out > 0 && back > ROAD && back < GORGE && size > 0.5 && size < 6, `${land}: ${name}`);
            }
            for (let i = 1; i < trees.length; i++) assert.notEqual(trees[i][0], trees[i - 1][0], `${land} ${side}`);
        }
    }
});
