// Heads after animals: a muzzle and a skull of its own for some of the dragons of ten kinds, the others keep the head of their kind; nothing is turned over, the neck stays.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { wildLook } from '../src/care/wild.js';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { eyeSeatOf, EYE_DOMES, EYE_SEATS } from '../src/data/dragonEyeSeats.js';
import { BORN_HEADS, HEAD_SHAPES, headShapeOf, OTHER_HEADED } from '../src/data/dragonHeadShapes.js';
import { SPECIES } from '../src/data/dragons.js';
import { heldBy, skulled, skullOf } from '../src/dragons/form/cranium.js';
import { muzzled, muzzleOf } from '../src/dragons/form/muzzle.js';
import { reshaped } from '../src/dragons/form/reshape.js';
import { surfaceOf } from '../src/dragons/form/rig.js';
import { tintOf } from '../src/dragons/form/tint.js';
import { isUnpainted } from '../src/dragons/form/which.js';

const formOf = (kind) => { const file = (end) => new URL(`../public/art/dragons/form/${KIND_FORMS[kind]}-coarse.${end}`, import.meta.url), raw = readFileSync(file('bin')), rig = JSON.parse(readFileSync(file('json'))); return { rig, surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)) }; };
const forms = Object.fromEntries(Object.keys(BORN_HEADS).map((kind) => [kind, formOf(kind)]));
const orderOf = (rig) => Object.fromEntries(rig.bones.map(({ key }, i) => [key, i]));
const seeds = Array.from({ length: 1500 }, (_, i) => (i * 2654435761) >>> 0);

test('head shapes: every second dragon of ten kinds is born with the other head, all other kinds have their own', () => {
    for (const { id } of SPECIES) {
        const looks = seeds.map((seed) => wildLook(seed, id)), open = looks.filter((look) => look?.shape !== 'snouty'), heads = open.map((look) => look?.head).filter(Boolean);
        assert.ok(Math.abs(heads.length / open.length - (Object.hasOwn(BORN_HEADS, id) ? OTHER_HEADED / 100 : 0)) < 0.04, `${id}: ${heads.length} of ${open.length}`);
        assert.ok(heads.every((head) => head === BORN_HEADS[id]), id);
        assert.ok(looks.every((look) => !(look?.head && (look.snout || look.shape === 'snouty'))), `${id}: one muzzle is enough`);
    }
    assert.equal(headShapeOf({ head: 'toString' }), null);
    assert.equal(headShapeOf(null), null);
});

test('head shapes: no painting may stand in for one, and the eyes sit where they belong', () => {
    assert.equal(isUnpainted({ look: { head: 'fox' } }), true);
    for (const [name, { seat, dome }] of Object.entries(HEAD_SHAPES)) {
        assert.ok(Object.hasOwn(EYE_SEATS, seat) && Object.hasOwn(EYE_DOMES, dome), name);
        const own = eyeSeatOf({ species: 'frostling' }), { much } = headShapeOf({ head: name }), { side, dome: up } = eyeSeatOf({ species: 'frostling', look: { head: name } });
        assert.ok(much > 0 && much <= 1 && Math.abs(side - own.side - (EYE_SEATS[seat] - own.side) * much) < 1e-9 && up.every((value, i) => Math.abs(value - own.dome[i] - (EYE_DOMES[dome][i] - own.dome[i]) * much) < 1e-9), name);
    }
    assert.equal(eyeSeatOf({ species: 'frostling', look: { head: 'hare', eyeSeat: 'hunter' } }).side, EYE_SEATS.hunter);
});

test('head shapes: a skull changes nothing where the neck holds, turns nothing over and is rounder on a hatchling', () => {
    for (const [kind, { rig, surface }] of Object.entries(forms)) {
        const place = skullOf(rig, surface, orderOf(rig)), { eye: [x, y], back, top } = place, size = x - back, out = [0, 0, 0];
        assert.ok(size > 0.05 && size < 0.35 && top > 0.03 && top < 0.25, `${kind}: ${JSON.stringify(place)}`);
        for (const name of Object.keys(HEAD_SHAPES)) {
            const look = { head: name }, told = `${kind} ${name}`, grown = skulled(look, place), young = skulled(look, place, 0);
            const at = (put, b, up, side, held = 1) => { const p = [x - b * size, y + up * size, side * size]; put(...p, held, out); return p.map((value, i) => value + out[i]); };
            assert.deepEqual(at(grown, 0.9, -0.4, 0.2, 0), [x - 0.9 * size, y - 0.4 * size, 0.2 * size], `${told}: its neck`);
            for (const put of [grown, young]) for (const up of [0.1, 0.3]) {
                let before = Infinity;
                for (let b = -0.4; b <= 1; b += 0.05) {
                    const [ahead, high, side] = at(put, b, up, 0.2), [, higher] = at(put, b, up + 0.1, 0.2);
                    assert.ok(ahead < before && high > y && higher > high && side > 0, `${told} at ${b}`);
                    before = ahead;
                }
            }
            const much = (put) => { let sum = 0; for (const b of [0.2, 0.6, 1]) for (const up of [-0.3, 0.2, 0.5]) for (const side of [0.1, 0.4]) { put(x - b * size, y + up * size, side * size, 1, out); sum += Math.hypot(...out); } return sum; };
            assert.ok(much(young) < much(grown), told);
        }
        assert.equal(skulled({}, place), null, kind);
        assert.equal(heldBy(surface, { head: -1, jaw: -1 }, 0), 0);
    }
});

test('head shapes: ahead of the eyes every muzzle goes forward all the way, its bridge over its chin', () => {
    for (const [kind, { rig, surface }] of Object.entries(forms)) {
        const place = muzzleOf(rig, surface), { from, long, lip } = place, out = [0, 0, 0], moved = (put, at, jaw = 0) => { put(...at, jaw, out); return at.map((value, i) => value + out[i]); };
        for (const name of Object.keys(HEAD_SHAPES)) for (const growth of [0, 1]) {
            const put = muzzled({ species: kind, look: { head: name } }, place, growth);
            let before = -Infinity;
            for (let u = 0; u <= 1; u += 0.05) {
                const x = from + u * long, [ahead, bridge] = moved(put, [x, lip + 0.05, 0]), [, chin] = moved(put, [x, lip - 0.05, 0], 1), [, , side] = moved(put, [x, lip, 0.05]);
                assert.ok(ahead > before && bridge > chin + 0.02 && side > 0.01, `${kind} ${name} at ${u}: ${[ahead, bridge, chin, side]}`);
                before = ahead;
            }
        }
    }
});

test('head shapes: another skull moves nothing but the head: claws stay on the paws and tips on the tail', () => {
    for (const [kind, { rig, surface }] of Object.entries(forms)) for (const claws of ['long', 'webbed']) {
        const [own, other] = [{}, { head: BORN_HEADS[kind] }].map((head) => { const dragon = { species: kind, seed: 7, look: { claws, tail: 'spade', horns: 'buds', ...head } }; return reshaped(rig, surface, dragon, { growth: 1, colours: tintOf(dragon) }); });
        const far = own.bones.map(({ key }) => /^(fore|hind|tail)/.test(key)); // what hangs on these alone is no part of the head
        const limbs = ({ positions, weights, held }) => Array.from({ length: positions.length / 3 }, (_, i) => i).filter((i) => [0, 1, 2, 3].every((k) => !weights[i * 4 + k] || far[held[i * 4 + k]])).flatMap((i) => [...positions.subarray(i * 3, i * 3 + 3)]);
        const [was, is] = [limbs(own), limbs(other)];
        assert.ok(was.length > 1000 && is.length === was.length, `${kind}: ${was.length} ${is.length}`);
        assert.ok(was.every((value, k) => Math.abs(value - is[k]) < 1e-5), `${kind} with ${claws} claws`);
    }
});
