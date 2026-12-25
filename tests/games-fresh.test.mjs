// Two rounds one after the other never ask the same.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFresh } from '../src/games/fresh.js';
import { seeded } from './seeded.mjs';

test('what came lately waits until most others have had their turn', () => {
    const fresh = createFresh(), random = seeded(3), list = Array.from({ length: 20 }, (_, i) => i);
    let before = new Set();
    for (let round = 0; round < 30; round++) {
        const taken = fresh.take(random, list, 8);
        assert.equal(new Set(taken).size, 8);
        assert.ok(taken.every((one) => !before.has(one)));
        before = new Set(taken);
    }
});

test('a short list gives what it has, and never twice the same alone', () => {
    const fresh = createFresh(), random = seeded(5);
    assert.equal(fresh.take(random, [1, 2, 3], 3).length, 3);
    let last = null;
    for (let i = 0; i < 40; i++) { const one = fresh.one(random, ['a', 'b']); assert.notEqual(one, last); last = one; }
});

test('what was seen can be kept and taken up again', () => {
    const seen = [], random = seeded(8), first = createFresh(seen).take(random, [...'abcdefghij'], 5);
    assert.ok(createFresh(JSON.parse(JSON.stringify(seen))).take(random, [...'abcdefghij'], 4).every((one) => !first.includes(one)));
});
