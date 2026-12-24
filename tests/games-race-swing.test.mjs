// The painting behind the course: slides in a bend, never shows its edge, comes back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { swing } from '../src/games/race/swing.js';
import { RACE_LANDS } from '../src/data/raceLands.js';
import { existsSync } from 'node:fs';

test('it follows a bend, stays inside its painting and moves without a jerk', () => {
    let at = 0, before = 0;
    for (let i = 0; i < 600; i++) {
        at = swing(at, 4, 1 / 60, 60);
        assert.ok(at > 0 && at <= 60 && at - before <= 4 + 1e-9);
        before = at;
    }
    assert.ok(at > 40);
    assert.ok(swing(at, -4, 1 / 60, 60) < at - 3.5, 'a bend the other way is seen at once');
    for (let i = 0; i < 1200; i++) at = swing(at, 0, 1 / 60, 60);
    assert.ok(Math.abs(at) < 1.5);
    assert.ok(Math.abs(swing(0, 5000, 1 / 60, 60)) <= 60);
});

test('every land has a painting behind it, with its horizon inside', () => {
    for (const [name, { painting }] of Object.entries(RACE_LANDS)) for (const { art, horizon } of [painting, painting.wide ?? painting]) assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)) && horizon > 0.3 && horizon < 0.8, name);
});
