import test from 'node:test';
import assert from 'node:assert/strict';
import { hash } from '../src/games/hash.js';

test('hash: the same number gives the same value, from 0 up to 1, and neighbours differ', () => {
    const seen = new Set();
    for (let i = -200; i < 2000; i++) {
        const value = hash(i);
        assert.ok(value >= 0 && value < 1, `${i} gives ${value}`);
        assert.equal(value, hash(i));
        seen.add(value.toFixed(6));
    }
    assert.ok(seen.size > 2150, 'hardly two numbers share a value');
    const mean = [...Array(2000).keys()].reduce((sum, i) => sum + hash(i), 0) / 2000;
    assert.ok(Math.abs(mean - 0.5) < 0.03, `spread evenly: ${mean}`);
});
