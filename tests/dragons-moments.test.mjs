import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MOMENTS, momentFor } from '../src/dragons/painted/moments.js';

test('every painted moment is the one that fits itself', () => {
    MOMENTS.forEach((moment, i) => assert.equal(momentFor(moment), i));
});

test('from sliding to flying and through a beat no step is large', () => {
    let before = MOMENTS[momentFor({ slide: 1, wing: 0 })];
    assert.deepEqual([before.slide, Math.abs(before.wing)], [1, 0]);
    for (let i = 0; i <= 100; i++) {
        const now = MOMENTS[momentFor({ slide: 1 - i / 100, wing: 0 })];
        assert.ok(before.slide - now.slide <= 0.36 && Math.abs(now.wing) < 1e-9);
        before = now;
    }
    for (let i = 0; i <= 200; i++) {
        const now = MOMENTS[momentFor({ slide: 0, wing: Math.sin(i / 20) })];
        assert.ok(Math.abs(before.wing - now.wing) <= 0.26);
        before = now;
    }
});

test('a face is there on the belly and in the air, with the same wings; an unknown one is the plain one', () => {
    for (const face of ['glad', 'oops']) for (const slide of [0, 1]) for (const wing of [-1, 0, 1]) {
        const { face: shown, ...pose } = MOMENTS[momentFor({ slide, wing, face })], { face: plain, ...same } = MOMENTS[momentFor({ slide, wing })];
        assert.deepEqual([shown, plain, pose], [face, 'plain', same]);
    }
    assert.equal(MOMENTS[momentFor({ slide: 0.35, face: 'glad' })].face, 'plain');
    assert.equal(momentFor({ face: 'angry' }), momentFor({}));
});

test('wings further than they go stay at the end', () => {
    assert.equal(MOMENTS[momentFor({ slide: 0, wing: 3 })].wing, 1);
    assert.equal(MOMENTS[momentFor({ slide: 0, wing: -3 })].wing, -1);
});
