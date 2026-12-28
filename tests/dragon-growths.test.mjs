// What grows on the skin of a dragon as cards: ridges, manes, fins, ears (src/data/dragonGrowths.js, src/dragons/form/grown.js, skin.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CELLS, EARS, earsOf, GROWTHS, growthsOf, INSTEAD_OF, KIND_GROWTHS, MATERIALS, ROWS, SORTS, SORTS_OF, TINTS } from '../src/data/dragonGrowths.js';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { SPECIES } from '../src/data/dragons.js';
import { sortAtBirth } from '../src/dragons/form/born.js';
import { givenUp } from '../src/dragons/form/grown.js';
import { reshaped } from '../src/dragons/form/reshape.js';
import { bonesOf, surfaceOf } from '../src/dragons/form/rig.js';
import { CARD } from '../src/dragons/form/shade.js';
import { skinOf } from '../src/dragons/form/skin.js';
import { tintOf } from '../src/dragons/form/tint.js';

const file = (name) => new URL(`../public/art/dragons/form/${name}`, import.meta.url);
const known = {};
function formOf(name) {
    return (known[name] ??= (() => { const raw = readFileSync(file(`${name}-coarse.bin`)), rig = JSON.parse(readFileSync(file(`${name}-coarse.json`))); return { rig, surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)) }; })());
}
const madeOf = (dragon, growth = 0.6) => { const { rig, surface } = formOf(dragon.species); return reshaped(rig, surface, dragon, { growth, fed: 0.65, colours: tintOf(dragon) }); };

test('growths: every kind has ways and materials that exist, and no two kinds of a land have the same ears that stand off', () => {
    for (const kind of Object.keys(KIND_FORMS)) {
        const own = growthsOf({ species: kind });
        assert.ok(Object.hasOwn(EARS, own.ears), kind);
        for (const part of Object.keys(KIND_GROWTHS[kind])) assert.ok(own[part], `${kind} ${part}`);
    }
    const lands = Object.groupBy(SPECIES.filter(({ id }) => KIND_GROWTHS[id] && EARS[KIND_GROWTHS[id].ears] && !EARS[KIND_GROWTHS[id].ears].flat), ({ category }) => category);
    for (const [land, kinds] of Object.entries(lands)) assert.equal(new Set(kinds.map(({ id }) => KIND_GROWTHS[id].ears)).size, kinds.length, land);
    const plain = Object.values(KIND_GROWTHS).filter(({ ears }) => ears === 'none' || EARS[ears].flat).length;
    assert.ok(plain >= 8 && plain <= 14, `${plain} kinds have no ears that stand off`);
    for (const [name, { cell, ribbon = 0 }] of [...Object.entries(MATERIALS), ...Object.entries(EARS).filter(([, one]) => one)]) assert.ok(cell < CELLS * ROWS && ribbon < CELLS * ROWS, name);
});

test('growths: a look of its own goes before that of its kind, an older part in the same place takes it away', () => {
    assert.deepEqual(growthsOf({ species: 'glutnase', look: { ridge: 'low' } }).ridge, ['low', 'thorn']);
    assert.deepEqual(growthsOf({ species: 'glutnase', look: { ridgeOf: 'fur' } }).ridge, ['triple', 'fur']);
    assert.equal(growthsOf({ species: 'glutnase', look: { ridge: 'none' } }).ridge, null);
    assert.deepEqual(growthsOf({ species: 'glutnase', look: { back: 'sail' } }).ridge, ['sail', 'web'], 'a sail grows like a ridge');
    assert.deepEqual(growthsOf({ species: 'glutnase', look: { back: 'plates' } }).ridge, ['plates', 'plate']);
    for (const [tail, way] of [['tuft', ['tuft', 'fur']], ['fan', ['fan', 'web']], ['spade', ['spear', 'plate']]]) assert.deepEqual(growthsOf({ species: 'glutnase', look: { tail } }).plume, way, tail);
    for (const [part, look] of [['plume', { tail: 'club' }], ['ears', { fins: 'cheek' }]]) assert.equal(part in growthsOf({ species: 'glutnase', look }), false, `${part}: a body of its own stands there`);
    assert.ok(givenUp({ species: 'glutnase' }).has('back'), 'its flames go away');
    assert.ok(givenUp({ species: 'glutnase', look: { ridge: 'none' } }).has('back'), 'for a bare back, too');
    assert.equal(givenUp({ species: 'pilzhuetchen' }).has('cap'), false, 'it keeps its cap');
    assert.deepEqual(Object.keys(INSTEAD_OF).sort(), [...Object.keys(GROWTHS), 'ears'].sort());
});

test('growths: leaves, ferns and crystals come in sorts with colours of their own; who has none keeps what its kind has', () => {
    for (const sort of SORTS) assert.ok(MATERIALS[sort].tints.length > 1 && MATERIALS[sort].tints.every((tint) => TINTS[tint]), sort);
    assert.deepEqual(growthsOf({ species: 'blattwedel', look: { sort: 'oak' } }).ridge, ['triple', 'oak']);
    assert.deepEqual(growthsOf({ species: 'glutnase', look: { sort: 'oak' } }).ridge, ['triple', 'thorn'], 'horn is no leaf');
    assert.deepEqual(growthsOf({ species: 'blattwedel', look: { sort: 'toString' } }).ridge, ['triple', 'leaf']);
    assert.equal(earsOf({ species: 'blattwedel', look: { sort: 'maple' } }).cell, MATERIALS.maple.cell);
    assert.equal(earsOf({ species: 'blattwedel' }), EARS.leaf);
    assert.equal(earsOf({ species: 'pilzhuetchen' }), null);
    for (const [species, { sorts, often }] of Object.entries(SORTS_OF)) {
        const born = Array.from({ length: 900 }, (_, i) => sortAtBirth(i * 7919, species)), have = born.filter(({ sort }) => sort);
        assert.ok(Object.values(growthsOf({ species, look: { sort: sorts[0] } })).some((own) => own?.[1] === sorts[0]), `${species} shows its sort`);
        assert.ok(Math.abs(have.length / born.length - often / 100) < 0.06, species);
        assert.deepEqual([...new Set(have.map(({ sort }) => sort))].sort(), [...sorts].sort());
        for (const { sort, sortTint } of have) assert.ok(!sortTint || MATERIALS[sort].tints.includes(sortTint));
    }
    assert.deepEqual(sortAtBirth(5, 'glutnase'), {});
});

test('skin: a way out of the body meets it at one place, on its surface', () => {
    const { rig, surface } = formOf('frostling'), skin = skinOf(surface), at = Object.fromEntries(bonesOf(rig.bones).map(({ key, at }) => [key, at]));
    const [x, y] = at.neck2, side = skin.hit([x, y, 0.002], [0, 0, 1], 0.4), ahead = skin.hit([x, y, 0.002], [1, 0, 0], 0.4);
    assert.ok(side.at[2] > 0.02 && side.at[2] < 0.2 && Math.abs(side.at[0] - x) < 1e-6 && side.out[2] > 0.6);
    assert.ok(ahead.at[0] > x && ahead.out[0] > 0.6 && ahead.uv.every((one) => one >= 0 && one <= 1));
    assert.equal(skin.hit([x, y, 0.002], [0, 0, 1], 0.01), null, 'too far away');
    assert.equal(skinOf(surface), skin, 'worked out once');
    let seed = 0;
    const spots = skin.spots('top', 0.08, () => true, ({ out }) => out[1] > 0.3, () => (seed = (seed * 16807 + 11) % 2147483647) / 2147483647);
    assert.ok(spots.length > 8);
    for (const [i, one] of spots.entries()) for (const other of spots.slice(0, i)) assert.ok(Math.hypot(...one.at.map((value, k) => value - other.at[k])) >= 0.08);
});

test('growths: every way of every part grows on every body, the same on both sides, and is light', () => {
    for (const [i, species] of Object.keys(KIND_FORMS).entries()) for (const part of Object.keys(GROWTHS)) {
        const ways = Object.keys(GROWTHS[part]), way = ways[i % ways.length], material = Object.keys(MATERIALS)[i % Object.keys(MATERIALS).length], net = madeOf({ species, seed: 7, look: { [part]: way, [`${part}Of`]: material } }), told = `${species} ${part} ${way} ${material}`;
        const cards = [...net.rough.keys()].filter((one) => net.rough[one] === CARD), sides = [1, -1].map((side) => cards.filter((one) => net.positions[one * 3 + 2] * side > 0.012).length); // a long card in the middle may lie over by a hair
        assert.ok(cards.length > 8, told);
        assert.ok(Math.abs(sides[0] - sides[1]) <= cards.length * 0.2, `${told}: ${sides}`);
        assert.ok(net.positions.every(Number.isFinite) && net.uvs.every(Number.isFinite) && net.made.every(Number.isFinite), told);
        assert.ok(net.index.length / 3 < 5600, `${told}: ${net.index.length / 3} triangles`);
    }
});
