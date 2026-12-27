import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GIFT_SECONDS, OPENS, gift, opening, rocking, stirring, swelling } from '../src/hatch/motion.js';

test('an egg without warmth lies still, a warm one rocks gently and rests in between', () => {
    const at = Array.from({ length: 1200 }, (_, i) => i / 20);
    assert.ok(at.every((seconds) => rocking(seconds, 0) === 0));
    const warm = at.map((seconds) => Math.abs(rocking(seconds, 1)));
    assert.ok(Math.max(...warm) > 0.02 && Math.max(...warm) < 0.08);
    assert.ok(warm.filter((far) => far === 0).length > at.length * 0.7);
    assert.equal(stirring(-1), 0);
    assert.equal(stirring(9), 0);
    assert.ok(swelling(0.8) > 0.2 && swelling(2) === 0);
});

test('an ember flies from the crystal into the egg', () => {
    assert.equal(gift(-0.1), null);
    assert.equal(gift(GIFT_SECONDS), null);
    assert.ok(gift(0).along === 0 && gift(GIFT_SECONDS * 0.999).along > 0.99 && gift(GIFT_SECONDS / 2).up > 0.5);
});

test('it trembles, opens, and the hatchling comes up; everything ends at rest', () => {
    assert.ok(!opening(0).open && opening(0).up === 0 && opening(0).top.x === 0 && opening(0).top.y === 0);
    const open = opening(OPENS.stirs + 0.01);
    assert.ok(open.open && Math.abs(open.top.y) < 0.05 && open.turn === 0, 'the shell parts without a jump');
    const end = opening(OPENS.all);
    assert.ok(end.over && end.up === 1 && end.out === 1 && end.high < 1e-9 && end.top.seen === 0 && Math.abs(end.light - 0.25) < 1e-9);
    let last = 0;
    for (let seconds = 0; seconds < OPENS.all; seconds += 0.05) { const { up, top } = opening(seconds); assert.ok(up >= last && Math.abs(top.y) < 0.6); last = up; }
});
