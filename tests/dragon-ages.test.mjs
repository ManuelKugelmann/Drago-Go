// What age does to a dragon in 3D: hatchlings are all head, old ones wear beards (src/dragons/form/ages.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BEARDS, growthsOf, MATERIALS } from '../src/data/dragonGrowths.js';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { STATURES } from '../src/data/dragonStatures.js';
import { agedBody, hatchlingOf, oldOf } from '../src/dragons/form/ages.js';
import { reshaped } from '../src/dragons/form/reshape.js';
import { bonesOf, surfaceOf } from '../src/dragons/form/rig.js';
import { eyesOf, outOf, tintOf } from '../src/dragons/form/tint.js';
import { showsForm } from '../src/dragons/form/which.js';
import { bodyOf } from '../src/dragons/painted/body.js';

const file = (name) => new URL(`../public/art/dragons/form/${name}`, import.meta.url), known = {};
const formOf = (name) => (known[name] ??= (() => { const raw = readFileSync(file(`${name}-coarse.bin`)), rig = JSON.parse(readFileSync(file(`${name}-coarse.json`))); return { rig, surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)) }; })());
const madeOf = (dragon, growth) => { const { rig, surface } = formOf(dragon.species); return reshaped(rig, surface, dragon, { growth, fed: 0.65, colours: tintOf(dragon) }); };
const aged = (look, growth) => { const dragon = { species: 'glutnase', look, seed: 7 }; return agedBody(look, bodyOf(dragon, { growth }), growth); };

test('ages: it is a hatchling at first, then grows up, and only beyond that it gets old', () => {
    assert.deepEqual([0, 0.42, 1, 2].map(hatchlingOf), [1, 0, 0, 0]);
    assert.deepEqual([0, 1, 1.5, 2, 3].map(oldOf), [0, 0, 0.5, 1, 1]);
    assert.deepEqual([hatchlingOf(), oldOf()], [0, 0], 'without an age it is grown up');
    const steps = Array.from({ length: 21 }, (_, i) => hatchlingOf(i / 20));
    assert.ok(steps.every((value, i) => !i || value <= steps[i - 1]));
});

test('ages: no hatchling has a long neck or long legs, whatever it will be', () => {
    for (const stature of [undefined, ...Object.keys(STATURES)]) {
        const small = aged({ stature }, 0), grown = aged({ stature }, 1);
        assert.ok(small.neck < 0 && small.neck < grown.neck, `${stature} neck`);
        assert.ok(small.head > grown.head + 0.3 && small.short > grown.short && small.wings < grown.wings, `${stature} head, legs, wings`);
        assert.ok(small.tail > 0 && small.arms > 0 && grown.tail === 0 && grown.arms === 0, `${stature} tail, arms`);
    }
});

test('ages: the bones of a hatchling stand in the same order, and its tail ends at its last bone', () => {
    const { rig } = formOf('glutnase'), was = Object.fromEntries(bonesOf(rig.bones).map(({ key, at }) => [key, at]));
    const now = Object.fromEntries(madeOf({ species: 'glutnase', seed: 7 }, 0).bones.map(({ key, at }) => [key, at]));
    assert.ok(now.head[1] < was.head[1] && now.head[1] > now.chest[1], 'its head is lower, but over its breast');
    const long = (at) => Math.hypot(...at.tail6.map((value, i) => value - at.tail1[i]));
    assert.ok(long(now) < long(was) * 0.85, 'its tail is shorter');
});

test('ages: milk teeth are short, an old one looks out from under heavy lids and long brows', () => {
    const [every, first, long] = outOf({ species: 'glutnase' }, 0), grown = outOf({ species: 'glutnase' });
    assert.ok(every === grown[0] && first === grown[1] && long < grown[2] * 0.6);
    const eye = { size: 1, slant: 0, fierce: 0, lid: 0.1, brow: 0.5, thin: 1, blush: 0, lash: 0 }, [one, old] = [1, 2].map((growth) => eyesOf(eye, {}, growth));
    assert.ok(old.lid > one.lid && old.browLong > one.browLong && old.size < one.size && one.grey === 0 && old.grey > 0.5);
});

test('ages: every kind has a beard when it is old and none before; it stays within what a phone can draw', () => {
    for (const species of Object.keys(KIND_FORMS)) {
        const dragon = { species, seed: 7 }, [way, material] = growthsOf(dragon, 1).beard;
        assert.ok(BEARDS[way] && MATERIALS[material], species);
        assert.equal(growthsOf(dragon).beard, undefined, species);
        const [grown, old] = [1, 2].map((growth) => madeOf(dragon, growth));
        assert.ok(old.index.length > grown.index.length, `${species} wears it`);
        assert.ok(old.index.length / 3 < 6000, `${species}: ${old.index.length / 3} triangles`);
        assert.ok(old.positions.every(Number.isFinite), species);
    }
    assert.equal(growthsOf({ species: 'glutnase', look: { beard: 'none' } }, 1).beard, null, 'one may be without');
    assert.deepEqual(growthsOf({ species: 'glutnase', look: { beard: 'goatee' } }).beard, ['goatee', 'down'], 'and a young one may have one');
    assert.equal(growthsOf({ species: 'glutnase', look: { lashes: 'long' } }, 1).beard[0], 'fine', 'one with lashes has it at its cheeks');
});

test('ages: no painting is old, so an old one is a form on every device', () => {
    assert.equal(showsForm({}, 3, 1), false);
    assert.equal(showsForm({}, 3, 1.2), true);
});
