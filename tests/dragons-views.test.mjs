import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { RIGGED } from '../src/data/dragonArt.js';
import { MOODS } from '../src/data/dragonMoods.js';
import { bodyOf } from '../src/dragons/painted/body.js';
import { loopFrame } from '../src/dragons/painted/motion.js';
import { bendView, VIEWS } from '../src/dragons/painted/views.js';

const near = (a, b) => Math.abs(a - b) < 1e-6;
const plain = bodyOf({ seed: 4 }, { growth: 1 });

test('every dragon with parts has its other views', () => {
    for (const species of RIGGED) assert.ok(existsSync(new URL(`../public/art/dragons/turns/${species}.webp`, import.meta.url)), species);
});

for (const view of VIEWS) {
    test(`${view}: the loops close, and one foot is always on the ground`, () => {
        for (const action of ['walk', 'fly', undefined]) for (const place of [[-0.1, 0], [0.1, 0], [0.4, 0.6], [0, 0.9]]) {
            const [first, last] = [0, 1].map((at) => bendView(place, view, loopFrame(at, { action }, plain), plain));
            assert.ok(near(first[0], last[0]) && near(first[1], last[1]), `${action} ${place}`);
        }
        for (let at = 0; at < 1; at += 0.05) {
            const feet = [-0.12, 0.12].map((x) => bendView([x, 0], view, loopFrame(at, { action: 'walk' }, plain), plain)[1]);
            assert.ok(Math.min(...feet) < 0.012, `${at} ${feet}`);
        }
    });
    test(`${view}: the picture never folds over itself`, () => {
        for (const mood of Object.keys(MOODS)) for (const growth of [0, 1]) for (const fed of [0, 1]) for (const action of ['walk', 'fly']) for (let at = 0; at < 1; at += 0.125) {
            const body = bodyOf({ seed: 4 }, { growth, fed }), frame = loopFrame(at, { action, mood }, body), go = (x, y) => bendView([x, y], view, frame, body), by = 0.02;
            for (let x = -0.6; x <= 0.6; x += 0.08) for (let y = 0; y <= 1.05; y += 0.07) {
                const a = go(x, y), b = go(x + by, y), c = go(x, y + by);
                assert.ok((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0, `${mood} ${action} ${at} ${x.toFixed(2)} ${y.toFixed(2)}`);
            }
        }
    });
}
