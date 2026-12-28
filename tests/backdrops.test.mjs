// The far pictures of the places inside the hollow world: every place lies in a land, and every land has all it needs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BACKDROPS, LIES_IN, backdropOf } from '../src/data/backdrops.js';
import { CATEGORIES } from '../src/data/dragons.js';

test('every place lies in a land that has its pictures and is a land of dragons', () => {
    for (const place of Object.keys(LIES_IN)) assert.ok(backdropOf(place), place);
    for (const [land, { far, walls, drawn }] of Object.entries(BACKDROPS)) {
        assert.ok(CATEGORIES[land], land);
        assert.equal(walls.length, 2, 'one at the left, one at the right');
        for (const art of [far, ...walls]) assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
        for (const colour of ['haze', 'rock', 'light']) assert.match(drawn[colour], /^#[0-9a-f]{6}$/, `${land}: ${colour}`);
    }
});

test('no picture is there for a land in which nothing lies', () => {
    assert.deepEqual(Object.keys(BACKDROPS).sort(), [...new Set(Object.values(LIES_IN))].sort());
});
