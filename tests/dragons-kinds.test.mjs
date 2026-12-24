import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOXES } from '../src/data/dragonArt.js';
import { DRESSING } from '../src/data/dragonDressing.js';
import { ELEMENTS, STYLES } from '../src/data/dragonElements.js';
import { GROWN, MISSING } from '../src/data/dragonHeads.js';
import { MARKS } from '../src/data/dragonMarks.js';
import { SPECIES } from '../src/data/dragons.js';
import { SHAPES } from '../src/data/dragonShapes.js';
import { HORNS, hornsFor, thingsFor, WINGS } from '../src/data/dragonWears.js';
import { asPainted, lookOf, paintingOf } from '../src/dragons/kinds.js';
import { baseFor } from '../src/dragons/painted/heads/place.js';
import { wornBy } from '../src/dragons/painted/worn.js';

const kinds = new Map([['gewitterchen', { id: 'gewitterchen', painted: 'funkenfloh', look: { element: 'lightning', horns: 'big' } }]]);

test('a kind without a painting of its own is drawn as another one, with its own look on it', () => {
    const dragon = { species: 'gewitterchen', seed: 7, category: 'fire', look: { element: 'fire', style: 'soft', wears: 'cap', shape: 'longHorned', wings: 'large' } };
    assert.deepEqual(asPainted(dragon, kinds), { species: 'funkenfloh', seed: 7, category: 'fire', look: { element: 'lightning', horns: 'big', style: 'soft', wings: 'large' } });
    assert.equal(dragon.species, 'gewitterchen', 'the dragon itself stays what it is');
    assert.equal(paintingOf('gewitterchen', kinds), 'funkenfloh');
    assert.deepEqual(asPainted({ species: 'gewitterchen', seed: 7, look: null }, kinds).look, { element: 'lightning', horns: 'big' });
});

test('a painted species stays the very same dragon', () => {
    const dragon = { species: 'frostling', seed: 7, look: { style: 'deep' } };
    assert.equal(asPainted(dragon, kinds), dragon);
    assert.equal(paintingOf('frostling', kinds), 'frostling');
});

test('what differs from one dragon to the next stays where the kind says nothing', () => {
    assert.deepEqual(lookOf({ element: 'ice' }, { shape: 'sturdy', wears: 'cap', horns: 'big' }), { element: 'ice', shape: 'sturdy', wears: 'cap', horns: 'big' });
    assert.deepEqual(lookOf({ wears: ['flower', 'pebbles'] }, { wears: 'cap' }), { wears: ['flower', 'pebbles'] });
});

test('a dragon can wear several things, its horns lie lowest', () => {
    assert.deepEqual(wornBy({ species: 'pilzhuetchen', look: { horns: 'big', wears: ['flower', 'pebbles'] } }), ['bigHorns', 'flower', 'pebbles']);
    assert.deepEqual(wornBy({ species: 'frostling', look: { wears: 'flower' } }), ['flower']);
});

test('a thing drawn for one painting is worn on it, and nobody else gets it by chance', (t) => {
    DRESSING.trialCrest = { ...DRESSING.flower, of: 'frostling', drawn: true };
    t.after(() => { delete DRESSING.trialCrest; });
    assert.deepEqual(wornBy({ species: 'frostling', look: { wears: ['trialCrest'] } }), ['trialCrest']);
    for (const { id } of SPECIES) assert.ok(!thingsFor(id).includes('trialCrest'), id);
});

test('every kind that uses another painting names one that exists, and a look that exists and suits it', () => {
    for (const { id, painted, look } of SPECIES.filter((kind) => kind.painted || kind.look)) {
        assert.ok(Object.hasOwn(BOXES, painted) && !Object.hasOwn(BOXES, id), id);
        const { element, style, shape, horns, wings, marks, wears = [], ...rest } = look;
        assert.deepEqual(rest, {}, id);
        for (const [name, all] of [[element, ELEMENTS], [style, STYLES], [shape, SHAPES], [horns, { ...HORNS, ...GROWN }], [wings, WINGS], [marks, MARKS]]) assert.ok(name === undefined || Object.hasOwn(all, name), `${id} ${name}`);
        assert.ok(!horns || hornsFor(painted).includes(horns) || (GROWN[horns]?.own && baseFor(painted) && !MISSING[painted]?.some((part) => GROWN[horns][part])), `${id} ${horns}`);
        for (const thing of [wears].flat()) assert.ok(Object.hasOwn(DRESSING, thing) && (DRESSING[thing].drawn ? DRESSING[thing].of === painted : thingsFor(painted, { horns }).includes(thing)), `${id} ${thing}`);
    }
});
