import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { DRESSING } from '../src/data/dragonDressing.js';
import { POINTS } from '../src/data/dragonPoints.js';
import { thingsFor } from '../src/data/dragonWears.js';
import { fitOf, netOfThing, netOnPose, wornBy } from '../src/dragons/painted/worn.js';

test('a dragon wears what its look says, but not twice what it was painted with', () => {
    assert.equal(wornBy({ species: 'frostling', look: { wears: 'cap' } }), 'cap');
    for (const dragon of [{ species: 'frostling' }, { species: 'frostling', look: {} }, { species: 'frostling', look: { wears: 'toString' } }, { species: 'pilzhuetchen', look: { wears: 'cap' } }]) assert.equal(wornBy(dragon), null);
});

test('a fit finds turn, size and shift again', () => {
    const from = [[0, 0], [1, 0], [0.3, 0.8]], go = ([x, y]) => [2 + 0.5 * (x * 0.8 - y * 0.6), -1 + 0.5 * (x * 0.6 + y * 0.8)], fit = fitOf(from, from.map(go));
    for (const place of [[0.4, 0.4], [-2, 3]]) fit(place).forEach((v, k) => assert.ok(Math.abs(v - go(place)[k]) < 1e-9));
});

test('every thing has its picture and sits on the head of every species, in every pose', () => {
    for (const thing of Object.keys(DRESSING)) {
        assert.ok(existsSync(new URL(`../public/art/dragons/worn/${thing}.webp`, import.meta.url)), thing);
        for (const [species, poses] of Object.entries(POINTS)) for (const [cell, { eye, horn }] of Object.entries(poses)) {
            const { points, uv } = netOnPose(thing, species, cell), middle = [0, 1].map((k) => points.reduce((sum, at) => sum + at[k], 0) / points.length);
            assert.ok(Math.hypot(middle[0] - (eye[0] + horn[0]) / 2, middle[1] - (eye[1] + horn[1]) / 2) < 0.12, `${thing} on ${species}, ${cell}`);
            assert.ok(middle[1] < eye[1], `${thing} above the eye of ${species}, ${cell}`);
            assert.ok(uv.every((v) => v >= 0 && v <= 1));
        }
    }
});

test('what cannot be seen from the front is not drawn there', () => {
    assert.equal(netOfThing('flower', 'front'), null);
    assert.ok(netOfThing('flower', 'back') && netOfThing('cap', 'front'));
});

test('no species may wear what it has already', () => {
    for (const [thing, { of }] of Object.entries(DRESSING)) assert.ok(!thingsFor(of).includes(thing));
    assert.deepEqual(thingsFor('frostling'), Object.keys(DRESSING));
});
