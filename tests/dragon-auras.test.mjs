// What comes off a dragon of a land (src/data/dragonAuras.js, src/dragons/form/drift.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AURAS, auraOf } from '../src/data/dragonAuras.js';
import { SPECIES } from '../src/data/dragons.js';
import { driftOf, startsOf } from '../src/dragons/form/drift.js';
import { bonesOf } from '../src/dragons/form/rig.js';

test('every dragon that stands on the ground has something about it, one of an element has only that of its element', () => {
    for (const { id, category, look } of SPECIES) assert.equal(Boolean(auraOf({ species: id, look })), category !== 'sky' && !look?.element, id);
    assert.equal(auraOf({ species: 'frostling', look: { element: 'fire' } }), null);
    assert.equal(auraOf({ species: 'frostling', look: { aura: 'none' } }), null);
    assert.equal(auraOf({ species: 'frostling', look: { aura: 'embers' } }), AURAS.embers);
});

test('it begins at bones there are, on both sides', () => {
    const rig = JSON.parse(readFileSync(new URL('../public/art/dragons/form/frostling-coarse.json', import.meta.url))), bones = new Set(bonesOf(rig.bones).map(({ key }) => key));
    for (const [name, aura] of Object.entries(AURAS)) {
        const starts = startsOf(aura);
        assert.equal(starts.length, aura.many);
        for (const { bone } of starts) assert.ok(bones.has(bone), `${name} ${bone}`);
        assert.ok(starts.some(({ at }) => at[2] > 0) && starts.some(({ at }) => at[2] < 0), name);
    }
});

test('it stays small, comes and goes softly, and its round has no seam', () => {
    const STEP = 1 / 360; // of six seconds: one picture of the screen
    for (const [name, aura] of Object.entries(AURAS)) for (const start of startsOf(aura)) for (let at = 0; at < 1; at += STEP) {
        const now = driftOf(aura, start, at), next = driftOf(aura, start, at + STEP);
        assert.ok(Math.abs(now.light - next.light) < 0.16, `${name} flashes`);
        if (now.light > 0.1 && next.light > 0.1) assert.ok(Math.hypot(...now.off.map((value, i) => value - next.off[i])) < 0.02, `${name} jumps`);
        assert.ok(now.size <= 0.08 && now.light <= 1);
        assert.ok(Math.abs(driftOf(aura, start, at + 1).off[1] - now.off[1]) < 1e-6);
    }
});
