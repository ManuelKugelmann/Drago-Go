import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COLOURS } from '../src/data/dragonColours.js';
import { HELD_BACK, LESS } from '../src/data/dragonCalm.js';
import { ELEMENTS } from '../src/data/dragonElements.js';
import { calm, heldBack } from '../src/dragons/painted/calm.js';

const calmed = (lab, much) => { const own = [...lab]; calm(own, much); return own; };
const strength = ([, a, b]) => Math.hypot(a, b), lost = (lab, much = 1) => 1 - strength(calmed(lab, much)) / strength(lab);

test('nothing held back: every colour stays', () => {
    for (const { body } of Object.values(COLOURS)) assert.deepEqual(calmed(body, 0), body);
});

test('every strong colour gets calmer, and more so the more is held back', () => {
    for (const [species, { body }] of Object.entries(COLOURS)) if (strength(body) > 0.06) {
        assert.ok(lost(body) > 0.03, species);
        assert.ok(lost(body, 1.5) > lost(body), species);
    }
});

test('violet is held back more than ochre and moss', () => {
    const of = (degrees) => [0.6, 0.1 * Math.cos((degrees * Math.PI) / 180), 0.1 * Math.sin((degrees * Math.PI) / 180)];
    assert.ok(lost(of(-45)) > lost(of(75)) + 0.1);
    assert.ok(lost(of(-45)) > lost(of(130)) + 0.1);
});

test('white, black and grey stay', () => {
    for (const light of [0, 0.12, 0.5, 1]) calmed([light, 0, 0], 1).forEach((v, k) => assert.ok(Math.abs(v - [light, 0, 0][k]) < 1e-6));
});

test('some keep more: they are species and elements there are, and an element counts instead of the species', () => {
    for (const species of Object.keys(LESS.species)) assert.ok(COLOURS[species], species);
    for (const element of Object.keys(LESS.element)) assert.ok(ELEMENTS[element], element);
    assert.equal(heldBack('frostling'), HELD_BACK);
    assert.equal(heldBack('pilzhuetchen', { element: 'fire' }), HELD_BACK);
    assert.equal(heldBack('frostling', { element: 'plasma' }), HELD_BACK * LESS.element.plasma);
});
