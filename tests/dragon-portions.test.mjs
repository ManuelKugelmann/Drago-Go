// The parts of a dragon's body, each painted by a program of its own (src/dragons/form/portions.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { WING_TYPES } from '../src/data/dragonWingTypes.js';
import { netOf } from '../src/dragons/form/net.js';
import { PORTIONS, portioned } from '../src/dragons/form/portions.js';
import { surfaceOf } from '../src/dragons/form/rig.js';
import { BODY } from '../src/dragons/form/shade.js';
import { tintOf } from '../src/dragons/form/tint.js';

const file = (name) => new URL(`../public/art/dragons/form/${name}`, import.meta.url), formOf = (name) => { const raw = readFileSync(file(`${name}.bin`)), rig = JSON.parse(readFileSync(file(`${name}.json`))); return { rig, surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), fins: Infinity, lines: null }; };

test('portions: every triangle is in one of them, and there is a program for each', () => {
    const { index, portions } = portioned(Uint16Array.from([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]), [1, 1, 1, 5, 5, 5, -3, -3, -3, 1, 1, 1], [0, 0, 0, 0, 0, 0, 1.5, 1.5, 1.5, 1.2, 1.2, 1.2].flatMap((own) => [0, 0, 0, own]), [0, 0, 0, 0, 0, 0, 0.5, 0.5, 0.5, 40, 40, 40].flatMap((v) => [0, v]));
    assert.deepEqual(portions, { inner: [0, 3], skin: [3, 3], worn: [6, 3], winged: [9, 3] });
    assert.deepEqual([...index], [3, 4, 5, 0, 1, 2, 6, 7, 8, 9, 10, 11]);
    assert.ok(PORTIONS.every((part) => BODY[part].fragmentShader));
});

test('portions: no triangle lies between two of them, whatever a dragon has', () => {
    for (const species of Object.keys(KIND_FORMS)) {
        const form = formOf(`${species}-coarse`);
        for (const look of [null, ...Object.keys(WING_TYPES).slice(0, 4).map((wingType) => ({ wingType, wingClaws: 'fingers', horns: 'crown', tail: 'fan', fins: 'cheek', claws: 'hooves' }))]) {
            const dragon = { species, look, seed: 3 }, { index, portions, lists } = netOf(form, dragon, { growth: 0.6, fed: 0.65, colours: tintOf(dragon) }), [rough] = lists.rough, [tone] = lists.tone, [uv] = lists.uv;
            assert.equal(Object.values(portions).reduce((sum, [, many]) => sum + many, 0), index.length);
            for (let k = 0; k < index.length; k += 3) {
                const three = [0, 1, 2].map((n) => index[k + n]);
                assert.equal(new Set(three.map((i) => (rough[i] > 1.5 ? 'inner' : rough[i] > -0.5 && tone[i * 4 + 3] <= 0.5 ? 'skin' : uv[i * 2 + 1] > 19 ? 'winged' : 'worn'))).size, 1, `${species} ${look?.wingType}`);
            }
        }
    }
});
