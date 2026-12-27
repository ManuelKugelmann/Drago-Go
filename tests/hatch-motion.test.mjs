import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GIFT_SECONDS, OPENS, fallsAt, gift, opening, rocking, stirring, swelling } from '../src/hatch/motion.js';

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

test('it knocks a hole, rests, and the cracks run on from there; everything ends at rest', () => {
    const { stirs, pips, rests, cracks, falls, all } = OPENS, hole = stirs + pips;
    assert.ok(opening(0).crack === 0 && !opening(0).holed && opening(0).up === 0);
    assert.equal(opening(stirs).crack, 0, 'it stirs before the shell cracks');
    const small = opening(hole);
    assert.ok(small.holed && small.crack > 0.15 && small.crack < 0.25 && small.opened === 0);
    assert.ok(opening(hole + rests * 0.99).crack - small.crack < 1e-9 && opening(hole + rests * 0.9).push === 0, 'then it rests');
    assert.ok(opening(hole + rests + cracks).crack > 2.5, 'the cracks go all round');
    const end = opening(all);
    assert.ok(end.over && end.up === 1 && end.out === 1 && end.high < 1e-9 && end.opened === 1 && end.turn === 0);
    let last = opening(0);
    for (let seconds = 0; seconds < all; seconds += 1 / 60) {
        const next = opening(seconds);
        for (const name of ['crack', 'opened', 'up', 'out']) assert.ok(next[name] >= last[name] - 1e-9 && next[name] - last[name] < 0.35, `${name} at ${seconds.toFixed(2)}`);
        if (next.up > 0) assert.ok(seconds > hole + rests + cracks && next.opened > 0.3, 'it comes up when there is room');
        last = next;
    }
    assert.ok(falls > 0);
});

test('first the piece the tooth has loosened falls, then small ones, then one after the other', () => {
    const { stirs, pips, rests, cracks, falls } = OPENS;
    for (const many of [12, 17, 22]) {
        const at = Array.from({ length: many }, (_, i) => fallsAt(i, many));
        assert.ok(at.every((seconds, i) => !i || seconds >= at[i - 1]), at.join(' '));
        assert.ok(at[0] < stirs + pips && at[1] > stirs + pips + rests && Math.abs(at.at(-1) - (stirs + pips + rests + cracks + falls)) < 1e-9);
        assert.ok(at.slice(4).filter((seconds, i) => i && seconds - at[i + 3] < 0.02).length === 0, 'never two at once');
    }
});
