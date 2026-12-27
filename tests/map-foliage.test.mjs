// The soft light on leaves (src/map/three/foliage.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eyeOf } from '../src/map/three/eye.js';
import { SOFT, SOFTLY, bounced, sunnyFrom } from '../src/map/three/foliage.js';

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

test('trees are lit from above and beside, whichever way one looks, and nothing jumps while one turns', () => {
    const sun = [0.3, -0.6, Math.sqrt(1 - 0.45)];
    for (const pitch of [20, 45, 70, 85]) {
        const seen = Array.from({ length: 73 }, (_, i) => { const { right, up } = eyeOf({ x: 0, y: 0, distance: 100, pitch, bearing: i * 5 }); return sunnyFrom(sun, right, up); });
        for (const [i, light] of seen.entries()) {
            assert.ok(Math.abs(Math.hypot(...light) - 1) < 1e-9 && light[1] > 0.1 && light[2] > -0.2, `${pitch}, ${i * 5}: ${light}`);
            if (i) assert.ok(Math.hypot(...light.map((part, n) => part - seen[i - 1][n])) < 0.12);
        }
        assert.ok(seen.reduce((sum, [across]) => sum + across, 0) < 0, 'rather from the left');
    }
    // the sun over the right shoulder, looking north: it comes from the right, from above and from this side
    const { right, up } = eyeOf({ x: 0, y: 0, distance: 100, pitch: 80, bearing: 0 }), [across, high, near] = sunnyFrom([0.7, -0.4, 0.59], right, up);
    assert.ok(across > 0.3 && high > 0.3 && near > 0.2);
});
