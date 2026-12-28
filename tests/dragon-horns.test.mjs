import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FORM_PAIRS, SPREAD } from '../src/data/dragonFormParts.js';
import { GROWN } from '../src/data/dragonHeads.js';
import { horn } from '../src/dragons/form/parts.js';

const TONES = { lit: [0.8, 0.7, 0.6], dark: [0.3, 0.2, 0.2] };
const made = (more) => horn({ root: [0, 0, 0], lean: 10, bend: 5, long: 0.1, wide: 0.02, spread: [0.4, 0.3], ...TONES, ...more }).pieces[0];
/** The half width of the last ring of corners. */
function endOf({ at }, around = 6) {
    const last = Array.from({ length: around }, (_, i) => at.slice(at.length - 3 * (i + 1), at.length - 3 * i)), middle = [0, 1, 2].map((k) => last.reduce((sum, point) => sum + point[k], 0) / around);
    return Math.max(...last.map((point) => Math.hypot(...point.map((value, k) => value - middle[k]))));
}

test('a blunt horn ends round, not as if it was broken off', () => {
    for (const blunt of [0, 0.1, 0.4, 0.9]) assert.ok(endOf(made({ blunt })) < 0.0021, `blunt ${blunt} ends ${endOf(made({ blunt }))} wide`);
});

test('a horn that ends in a point has no corners more than before', () => {
    assert.equal(made({ blunt: 0 }).at.length, 12 * 6 * 3);
});

test('what is different of a pair of horns on a 3D form belongs to horns there are', () => {
    for (const name of Object.keys(FORM_PAIRS)) assert.ok(GROWN[name]?.pair && SPREAD[name], name);
});
