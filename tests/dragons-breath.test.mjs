// When live dragons fill the time of the page (src/dragons/painted/breath.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBreath } from '../src/dragons/painted/breath.js';

/** many dragons, each painted every `gap` ms for `took` ms, for so many seconds; from: the time it begins */
function stand(breath, { many, gap, took, seconds, from = 0 }) {
    for (let at = from; at < from + seconds * 1000; at += gap) for (let one = 0; one < many; one++) breath.add(at + one * took, took);
}

test('one dragon, or four on a quick phone, never make it short of breath', () => {
    for (const { many, took } of [{ many: 1, took: 10 }, { many: 4, took: 1.3 }]) {
        const breath = createBreath();
        stand(breath, { many, took, gap: 33, seconds: 5 });
        assert.equal(breath.short(), false);
    }
});

test('four on a slow one do, and it stays so when they are painted less often', () => {
    const breath = createBreath();
    stand(breath, { many: 4, took: 8, gap: 33, seconds: 3 });
    assert.equal(breath.short(), true);
    stand(breath, { many: 4, took: 8, gap: 48, seconds: 5, from: 3000 });
    assert.equal(breath.short(), true, 'or they would change to and fro');
});

test('it recovers when they have gone, and after a rest it begins anew', () => {
    const breath = createBreath();
    stand(breath, { many: 4, took: 8, gap: 33, seconds: 3 });
    stand(breath, { many: 1, took: 8, gap: 48, seconds: 3, from: 3000 });
    assert.equal(breath.short(), false);
    stand(breath, { many: 4, took: 8, gap: 33, seconds: 3, from: 6000 });
    breath.add(60000, 8);
    assert.equal(breath.short(), false);
});
