// Dragons with a mane of water, fire, sand or blossoms (src/data/dragonManes.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AURAS, auraOf } from '../src/data/dragonAuras.js';
import { WILD_ELEMENTS } from '../src/data/dragonElements.js';
import { CELLS, CRESTS, PLUMES, RIDGES, ROWS, TINTS } from '../src/data/dragonGrowths.js';
import { FLOWING, MANE_COLOURS, MANE_EYES, MANE_TINTS, MANED, MANED_KINDS } from '../src/data/dragonManes.js';
import { irisOf, PUPILS } from '../src/data/dragonPupils.js';
import { reshaped } from '../src/dragons/form/reshape.js';
import { surfaceOf } from '../src/dragons/form/rig.js';
import { eyesOf, patchesOf, tintOf } from '../src/dragons/form/tint.js';
import { isUnpainted } from '../src/dragons/form/which.js';
import { labOf } from '../src/dragons/painted/colours.js';

const file = (name) => new URL(`../public/art/dragons/form/${name}`, import.meta.url);
const hueOf = (hex) => { const [, a, b] = labOf([1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)); return (Math.atan2(b, a) * 180) / Math.PI; };
const strengthOf = (hex) => Math.hypot(...labOf([1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)).slice(1));
const ALL = Object.entries(MANED_KINDS).flatMap(([family, kinds]) => kinds.map((kind, i) => [`${family} ${i}`, kind]));
const between = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

test('manes: each is made of one material, in colours of one family', () => {
    const cells = Object.values(FLOWING).flatMap(({ cell, ribbon }) => [cell, ribbon]);
    assert.ok(new Set(cells).size === cells.length && cells.every((cell) => cell < CELLS * ROWS));
    assert.ok(Object.values(FLOWING).every(({ tints }) => tints.length > 2 && tints.every((tint) => MANE_TINTS[tint] ?? TINTS[tint])) && !Object.keys(MANE_TINTS).some((tint) => TINTS[tint]));
    for (const [family, kinds] of Object.entries(MANED_KINDS)) assert.ok(kinds[0] === MANED[family] && new Set(kinds.map(({ species }) => species)).size === kinds.length && new Set(kinds.map(({ look }) => look.element)).size === kinds.length, `${family}: no two alike`);
    for (const [name, { species, look }] of ALL) {
        assert.ok(CRESTS[look.crest] && RIDGES[look.ridge] && PLUMES[look.plume] && MANE_EYES[look.iris], name);
        assert.ok(FLOWING[look.crestOf] && look.ridgeOf === look.crestOf && look.plumeOf === look.crestOf, name);
        const { body, wing, horns } = MANE_COLOURS[look.element];
        assert.ok(between(hueOf(body), hueOf(wing)) < 45 && (between(hueOf(body), hueOf(horns)) < 45 || strengthOf(horns) < 0.065), `${name}: horns in the same family, or as pale as bark`);
        assert.ok(!WILD_ELEMENTS.includes(look.element), 'nobody else is born in it');
        assert.ok(Object.values(AURAS).includes(auraOf({ species, look })), `${name} keeps the sparks of its land`);
        assert.ok(isUnpainted({ species, look }), `${name} is no painting`);
    }
});

test('manes: round pupils in the colour of the family, patches only where there are some', () => {
    const built = { size: 1, slant: 0, fierce: 0, lid: 0, high: 0, iris: [0.5, 0.4, 0.3] };
    for (const [, { species, look }] of ALL) assert.ok(irisOf({ species, look }).pupil[2] === PUPILS.round[2] && eyesOf(built, look).iris[0] !== 0.5, species);
    assert.deepEqual(Object.values(MANED).map((dragon) => patchesOf(dragon)[3] > 0), [false, false, true, false]);
    assert.equal(patchesOf({ species: 'frostling' })[3], 0);
});

test('manes: each of them is light enough for the map, at every age', () => {
    for (const [name, dragon] of ALL) {
        const raw = readFileSync(file(`${dragon.species}-coarse.bin`)), rig = JSON.parse(readFileSync(file(`${dragon.species}-coarse.json`))), surface = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
        for (const growth of [0, 0.6, 1, 2]) {
            const net = reshaped(rig, surface, dragon, { growth, fed: 0.65, colours: tintOf(dragon) });
            assert.ok(net.positions.every(Number.isFinite) && net.index.length / 3 < 6000, `${name} ${growth}: ${net.index.length / 3} triangles`);
        }
    }
});
