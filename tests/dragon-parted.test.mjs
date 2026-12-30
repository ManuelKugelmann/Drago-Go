// What grows on a head keeps clear of its horns (src/dragons/form/parted.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KIND_GROWTHS } from '../src/data/dragonGrowths.js';
import { coreOf, parted, within } from '../src/dragons/form/parted.js';
import { tube } from '../src/dragons/form/parts.js';
import { reshaped } from '../src/dragons/form/reshape.js';
import { surfaceOf } from '../src/dragons/form/rig.js';
import { CARD } from '../src/dragons/form/shade.js';
import { tintOf } from '../src/dragons/form/tint.js';

const file = (name) => new URL(`../public/art/dragons/form/${name}`, import.meta.url);
const post = [{ at: [0, 0, 0], wide: 0.05 }, { at: [0, 1, 0], wide: 0.05 }]; // a horn that stands up
const far = (a, b) => Math.hypot(...a.map((value, i) => value - b[i]));

test('horns: the middle line of a tube is found again from its corners', () => {
    const line = [[0, 0, 0], [0, 0.5, 0], [0.1, 1, 0]], core = coreOf(tube(line, [0.05, 0.04, 0.01], { tones: line.map(() => [0, 0, 0]) }).at, 6);
    core.forEach(({ at, wide }, i) => { assert.ok(far(at, line[i]) < 1e-6); assert.ok(Math.abs(wide - [0.05, 0.04, 0.01][i]) < 1e-6); });
});

test('horns: hair goes round one, stays as long as it is, and what is far from any stays as it was', () => {
    const hair = () => Float32Array.from([-0.2, 0.5, 0.01, -0.2, 0.52, 0.01, -0.05, 0.5, 0.01, -0.05, 0.52, 0.01, 0.1, 0.5, 0.01, 0.1, 0.52, 0.01]), laid = hair(), away = hair().map((value, i) => (i % 3 === 2 ? value + 1 : value)), kept = away.slice();
    parted(laid, 2, [post]);
    parted(away, 2, [post]);
    assert.deepEqual(away, kept);
    for (let i = 0; i < 6; i++) assert.equal(within(laid.subarray(i * 3, i * 3 + 3), [post]), null);
    assert.deepEqual([...laid.subarray(0, 3)], [...hair().subarray(0, 3)], 'its root stays');
    assert.ok(far(laid.subarray(0, 3), laid.subarray(6, 9)) > 0.149 && far(laid.subarray(6, 9), laid.subarray(12, 15)) > 0.149);
});

test('horns: on a very old dragon of any kind no hair, fin or ear goes through a horn, whichever it has', () => {
    for (const species of Object.keys(KIND_GROWTHS)) {
        const raw = readFileSync(file(`${species}-coarse.bin`)), rig = JSON.parse(readFileSync(file(`${species}-coarse.json`))), surface = surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
        for (const look of [{}, { horns: 'ram' }, { horns: 'ibex' }]) {
            const dragon = { species, look }, { positions, rough, index, horns } = reshaped(rig, surface, dragon, { growth: 2, fed: 0.65, colours: tintOf(dragon) }), at = (i) => positions.subarray(i * 3, i * 3 + 3);
            for (let i = 0; i < index.length; i += 3) {
                const three = index.slice(i, i + 3);
                if (rough[three[0]] !== CARD || far(at(three[0]), at(three[1])) < 1e-6) continue; // no room for it: it is not there
                for (const one of three) assert.ok((within(at(one), horns)?.deep ?? 0) <= 0.013, `${species} ${look.horns ?? ''}`);
            }
        }
    }
});
