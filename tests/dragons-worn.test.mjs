import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { DRESSING, HEADS } from '../src/data/dragonDressing.js';
import { POINTS } from '../src/data/dragonPoints.js';
import { hornsFor, HORNS, thingsFor } from '../src/data/dragonWears.js';
import { hornsOf, fitOf, netOfThing, netOnPose, netOnView, wornBy } from '../src/dragons/painted/worn.js';

test('a dragon wears what its look says, but not twice what it was painted with', () => {
    assert.deepEqual(wornBy({ species: 'frostling', look: { wears: 'cap' } }), ['cap']);
    for (const dragon of [{ species: 'frostling' }, { species: 'frostling', look: {} }, { species: 'frostling', look: { wears: 'toString' } }, { species: 'pilzhuetchen', look: { wears: 'cap' } }]) assert.deepEqual(wornBy(dragon), []);
});

test('other horns lie under what it wears, however they are written down', () => {
    assert.deepEqual(wornBy({ species: 'pilzhuetchen', look: { horns: 'big', wears: 'flower' } }), ['bigHorns', 'flower']);
    for (const species of ['pilzhuetchen', 'kieselkopf', 'kaktuskralle']) for (const look of [{ horns: 'big' }, { wears: 'bigHorns' }, { horns: 'big', wears: 'bigHorns' }]) assert.deepEqual(wornBy({ species, look }), ['bigHorns'], species);
    for (const [species, horns] of [['echohorn', 'big'], ['frostling', 'toString'], ['frostling', undefined]]) assert.deepEqual(wornBy({ species, look: { horns } }), []);
});

test('where horns grow out of the head they are not laid on as well, and an old note of them still counts', () => {
    for (const look of [{ horns: 'big' }, { wears: 'bigHorns' }, { horns: 'big', wears: 'bigHorns' }]) {
        assert.deepEqual(wornBy({ species: 'frostling', look }), []);
        assert.equal(hornsOf(look), 'big');
    }
    assert.deepEqual(wornBy({ species: 'frostling', look: { wears: ['bigHorns', 'flower'] } }), ['flower']);
    for (const look of [undefined, null, {}, { wears: 'flower' }]) assert.equal(hornsOf(look), undefined);
});

test('a fit finds turn, size and shift again', () => {
    const from = [[0, 0], [1, 0], [0.3, 0.8]], go = ([x, y]) => [2 + 0.5 * (x * 0.8 - y * 0.6), -1 + 0.5 * (x * 0.6 + y * 0.8)], fit = fitOf(from, from.map(go));
    for (const place of [[0.4, 0.4], [-2, 3]]) fit(place).forEach((v, k) => assert.ok(Math.abs(v - go(place)[k]) < 1e-9));
});

/** Who can wear it: all, or only the painting it was drawn for. */
const wearersOf = (thing) => (DRESSING[thing].drawn && !DRESSING[thing].anyone ? [DRESSING[thing].of] : Object.keys(POINTS));

test('every thing has its picture and sits on the head of every species, in every pose', () => {
    for (const [thing, { drawn, anyone }] of Object.entries(DRESSING)) {
        assert.ok(existsSync(new URL(`../public/art/dragons/worn/${thing}.webp`, import.meta.url)), thing);
        for (const species of wearersOf(thing)) for (const [cell, { eye, horn }] of Object.entries(POINTS[species])) {
            const { points, uv } = netOnPose(thing, species, cell), middle = [0, 1].map((k) => points.reduce((sum, at) => sum + at[k], 0) / points.length);
            if (thing === 'bigHorns') { assert.ok(middle[1] < eye[1], `horns of ${species}, ${cell}`); continue; } // they reach far behind the head
            assert.ok(Math.hypot(middle[0] - (eye[0] + horn[0]) / 2, middle[1] - (eye[1] + horn[1]) / 2) < (drawn && !anyone ? 0.14 : 0.12), `${thing} on ${species}, ${cell}`);
            assert.ok(!drawn || Math.max(...points.map(([, y]) => y)) > horn[1] + 0.04, `${thing} stands on the head of ${species}, ${cell}`); // a moon rises higher than a cap
            assert.ok(middle[1] < eye[1], `${thing} above the eye of ${species}, ${cell}`);
            assert.ok(uv.every((v) => v >= 0 && v <= 1));
        }
    }
});

test('in the turned views it sits over the middle of the head, for every species', () => {
    for (const thing of Object.keys(DRESSING)) for (const species of wearersOf(thing)) for (const [view, [middle, size]] of Object.entries(HEADS[species])) {
        const net = netOnView(thing, species, view);
        if (!net) continue;
        const xs = net.points.map(([x]) => x), at = (Math.min(...xs) + Math.max(...xs)) / 2;
        assert.ok(Math.abs(at - middle) < 0.05 && size >= 0.84 && size <= 1.12, `${thing} on ${species}, ${view}: ${at} ${middle}`);
    }
});

test('what cannot be seen from the front is not drawn there', () => {
    assert.equal(netOfThing('flower', 'front'), null);
    assert.ok(netOfThing('flower', 'back') && netOfThing('cap', 'front'));
});

/** Drawn for any dragon. */
const SMALL = ['butterfly', 'shell', 'acorns', 'iceCrystals', 'feather'];

test('no species may wear what it has already', () => {
    for (const [thing, { of, anyone }] of Object.entries(DRESSING)) assert.ok(anyone || !thingsFor(of).includes(thing));
    for (const of of ['pilzhuetchen', 'kieselkopf', 'gipfelgucker', 'kaktuskralle']) assert.ok(thingsFor(of).every((thing) => !DRESSING[thing].anyone), of); // painted with something on the head
    assert.deepEqual(thingsFor('frostling'), ['cap', 'flower', 'wreath', 'pebbles', ...SMALL]);
    assert.deepEqual(thingsFor('frostling', { horns: 'big' }), ['flower', 'wreath', 'pebbles', ...SMALL]);
    for (const [name, picture] of Object.entries(HORNS)) {
        assert.ok(DRESSING[picture].grows && !hornsFor(DRESSING[picture].of).includes(name));
        assert.ok(hornsFor('frostling').includes(name));
    }
});
