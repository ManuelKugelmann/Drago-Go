// The soft light on leaves (src/map/three/foliage.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SOFT, SOFTLY, bounced } from '../src/map/three/foliage.js';

const SHARES = Array.from({ length: 21 }, (_, i) => i / 20);

test('light from leaf to leaf makes hollows brighter, never darker, and no brighter than an open leaf', () => {
    for (const own of [0.05, 0.2, 0.45, 0.72, 0.9]) {
        let before = -1;
        for (const open of SHARES) {
            const seen = bounced(open, own);
            assert.ok(seen >= open && seen <= 1.001, `${open} of the sky, brightness ${own}: ${seen}`);
            assert.ok(seen >= before, 'the more sky, the brighter');
            before = seen;
        }
    }
});

test('a hollow in green leaves is a deeper green, not a grey', () => {
    const green = [0.72, 0.76, 0.38], [r, g, b] = green.map((own) => own * bounced(SOFTLY.pocket, own));
    assert.ok(g / b > (green[1] / green[2]) * 1.1);
    assert.ok(g > 0.35 && g > r * 0.99, 'and far from black');
});

test('it stays quiet: little shines through, the shade is cooler than the sun, the step is wide', () => {
    assert.ok(SOFTLY.shines <= 0.3);
    assert.ok(SOFTLY.sky[2] > SOFTLY.sky[0] && SOFTLY.ground[0] > SOFTLY.ground[2]);
    assert.ok(SOFTLY.edge[1] - SOFTLY.edge[0] > 0.8);
    assert.ok(SOFTLY.ambient < 0.7 && SOFTLY.around <= 0.6);
});

test('the shader gets the same numbers', () => {
    for (const name of ['bounced', 'leavesOf', 'softened']) assert.match(SOFT, new RegExp(`vec3 ${name}\\(`));
    assert.doesNotMatch(SOFT, /undefined|NaN/);
    assert.ok(SOFT.includes(SOFTLY.shines.toFixed(4)));
});
