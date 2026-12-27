// The nets of dragons are bent beside the page (src/dragons/form/net.js, net-worker.js): what goes to the worker and back has to be plain, and what it keeps must stay its own.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { netOf } from '../src/dragons/form/net.js';
import { bonesOf, surfaceOf } from '../src/dragons/form/rig.js';
import { skinOf } from '../src/dragons/form/skin.js';
import { throated } from '../src/dragons/form/throat.js';
import { tintOf } from '../src/dragons/form/tint.js';

const file = (name) => new URL(`../public/art/dragons/form/${name}`, import.meta.url);
function formOf(name) {
    const raw = readFileSync(file(`${name}-coarse.bin`)), rig = JSON.parse(readFileSync(file(`${name}-coarse.json`)));
    return { rig, surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), fins: Infinity, lines: null };
}
const howOf = (dragon, more) => ({ growth: 0.6, fed: 0.65, colours: { ...tintOf(dragon), table: null }, ...more });

test('nets: a worker gets and gives plain things, and may give its lists away', () => {
    for (const [species, look] of [['frostling', null], ['kieselkopf', { gait: 'four', horns: 'antlers' }], ['schneeflitz', { wingType: 'feathers', wingClaws: 'thumb' }], ['moosruecken', { skin: 'moss' }]]) for (const fine of [false, true]) {
        const form = structuredClone(formOf(species)), dragon = { species, look, seed: 7 }, how = structuredClone(howOf(dragon, { fine })), first = netOf(form, dragon, how), kept = structuredClone(first);
        structuredClone(first, { transfer: [first.index.buffer, ...Object.values(first.lists).map(([values]) => values.buffer)] });
        assert.equal(first.index.length, 0, 'given away');
        assert.deepEqual(netOf(form, dragon, how), kept, `${species}: the next one is the same`);
        for (const [key, [values, size]] of Object.entries(kept.lists)) assert.equal(values.length / size, kept.lists.position[0].length / 3, `${species} ${key}`);
        assert.ok(kept.index.every((one) => one < kept.lists.position[0].length / 3));
    }
});

test('nets: what is the same for all dragons of a kind is worked out once', () => {
    const { rig, surface } = formOf('frostling'), bones = bonesOf(rig.bones), at = Object.fromEntries(bones.map((bone) => [bone.key, bone.at]));
    assert.equal(throated(surface, bones, at), throated(surface, bones, at));
    assert.equal(skinOf(throated(surface, bones, at)), skinOf(throated(surface, bones, at)));
});
