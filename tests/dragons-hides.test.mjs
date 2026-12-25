import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { COLOURS } from '../src/data/dragonColours.js';
import { HIDES, KINDS, SMOOTH } from '../src/data/dragonHides.js';

test('every painted dragon has a skin of its own or is said to be smooth, none both', () => {
    assert.deepEqual([...Object.keys(HIDES), ...SMOOTH].sort(), Object.keys(COLOURS).sort());
});

test('every skin is one there is a picture of, and gentle', () => {
    assert.ok(existsSync('public/art/dragons/hides.png'));
    for (const [species, { kind, size, deep }] of Object.entries(HIDES)) {
        assert.ok(KINDS.includes(kind), species);
        assert.ok(size > 1 && size < 6, species);
        assert.ok(deep > 0 && deep <= 0.6, species);
    }
});
