// The mushrooms of the Pilzhütchen: which one is worn, and what it is made of (data/dragonMushrooms.js, dragons/form/cap.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { wildLook } from '../src/care/wild.js';
import { CAP_SEAT, CAP_TINTS, MUSHROOMS, mushroomOf } from '../src/data/dragonMushrooms.js';
import { mushroomAtBirth } from '../src/dragons/form/born.js';
import { capOn } from '../src/dragons/form/cap.js';
import { tintOf } from '../src/dragons/form/tint.js';
import { isUnpainted } from '../src/dragons/form/which.js';
import { seeded } from '../src/dragons/random.js';

test('those that are born now wear all sorts, one that a child has already keeps its fly agaric', () => {
    const born = Array.from({ length: 700 }, (_, seed) => mushroomAtBirth(seed * 7919, 'pilzhuetchen'));
    for (const name of Object.keys(MUSHROOMS)) { const share = born.filter((one) => (one.mushroom ?? 'fly') === name).length / born.length; assert.ok(share > 0.06 && share < 0.4, `${name}: ${share}`); }
    assert.equal(mushroomOf({ species: 'pilzhuetchen' }), MUSHROOMS.fly);
    assert.equal(mushroomOf({ species: 'pilzhuetchen', look: { mushroom: 'toString' } }), MUSHROOMS.fly);
    assert.equal(mushroomOf({ species: 'frostling', look: { mushroom: 'morel' } }), null);
    for (let seed = 0; seed < 60; seed++) {
        const { mushroom, capTint } = wildLook(seed, 'pilzhuetchen') ?? {}, born = mushroomAtBirth(seed, 'pilzhuetchen');
        assert.deepEqual([mushroom, capTint], [born.mushroom, born.capTint]);
        assert.deepEqual(mushroomAtBirth(seed, 'glutnase'), {});
    }
    assert.ok(isUnpainted({ look: { mushroom: 'morel' } })); // it is not painted anywhere
});

test('a cap can have another colour, and it takes on those of its element as the rest of the dragon does', () => {
    const plain = tintOf({ species: 'pilzhuetchen' }).cap, blue = tintOf({ species: 'pilzhuetchen', look: { capTint: 'blue' } }).cap, frozen = tintOf({ species: 'pilzhuetchen', look: { element: 'ice' } }).cap, whole = tintOf({ species: 'pilzhuetchen', look: { mushroom: 'chanterelle', capTint: 'violet' } }).cap;
    assert.ok(plain.light[0] > plain.light[2] && blue.light[2] > blue.light[0]);
    assert.notDeepEqual(frozen.light, plain.light);
    assert.deepEqual(whole.under, whole.light);
    assert.deepEqual(blue.under, plain.under);
    assert.deepEqual(blue.wart, plain.wart);
    assert.equal(tintOf({ species: 'frostling' }).cap, null);
    for (const [name, { tints }] of Object.entries(MUSHROOMS)) assert.ok(tints.every((tint) => Object.hasOwn(CAP_TINTS, tint)), name);
});

test('every mushroom is a sound net that faces outwards and stays small', () => {
    const colour = [0.5, 0.4, 0.3];
    for (const [name, mushroom] of Object.entries(MUSHROOMS)) {
        const pieces = capOn(mushroom, { dark: colour, light: colour, under: colour, wart: colour }, CAP_SEAT, seeded(7));
        assert.ok(pieces.reduce((sum, { corners }) => sum + corners.length / 3, 0) < 640, name);
        for (const { at, out, tone, corners, grain } of pieces) {
            const count = at.length / 3;
            assert.ok(out.length === at.length && tone.length === count * 4 && (!grain || grain.length === count) && corners.every((corner) => corner >= 0 && corner < count), name);
            assert.ok([...at, ...out, ...tone].every(Number.isFinite), name);
            for (let i = 0; i < count; i++) assert.ok(Math.abs(Math.hypot(...out.slice(i * 3, i * 3 + 3)) - 1) < 0.01, name);
        }
        const [, top] = pieces, last = top.at.length / 3 - 1, high = CAP_SEAT.up, outer = mushroom.around + 1; // the first corner of the second row lies at its back
        assert.ok(top.out.slice(last * 3).reduce((sum, value, k) => sum + value * high[k], 0) > 0.99, name);
        assert.ok(top.out[outer * 3] < 0, `${name}: its back looks inwards`);
    }
});
