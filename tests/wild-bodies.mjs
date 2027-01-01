// What dragon-wild-*.test.mjs ask of the bodies of wild dragons: 120 of every kind. About one in three hundred has all that is heavy at once (a bat's wings, a club, large horns) and comes to 6100 triangles; the middle is 5000. That takes long, so every file takes a part of the kinds, and they run side by side.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { wildGrowth, wildLook } from '../src/care/wild.js';
import { BORN } from '../src/data/dragonBuilds.js';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { SPECIES } from '../src/data/dragons.js';
import { netOf } from '../src/dragons/form/net.js';
import { bonesOf, HANDS_FROM, PIECE, surfaceOf } from '../src/dragons/form/rig.js';
import { tintOf } from '../src/dragons/form/tint.js';
import { formFor } from '../src/dragons/form/which.js';
import { asPainted } from '../src/dragons/kinds.js';

const PARTS = 3, file = (name) => new URL(`../public/art/dragons/form/${name}`, import.meta.url), KINDS = [...Object.keys(KIND_FORMS), ...SPECIES.filter(({ maned }) => maned).map(({ id }) => id)], known = new Map();
function bodyFor(name) {
    if (!known.has(name)) {
        const rig = JSON.parse(readFileSync(file(`${name}-coarse.json`))), raw = readFileSync(file(`${name}-coarse.bin`));
        known.set(name, { rig, surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), count: bonesOf(rig.bones).length });
    }
    return known.get(name);
}

/** part: 0 .. PARTS - 1 */
export function wildBodies(part) {
    for (const species of KINDS.filter((_, k) => k % PARTS === part)) {
        for (let i = 0; i < 120; i++) {
            const seed = (i * 2654435761 + 977) >>> 0, dragon = asPainted({ species, seed, look: wildLook(seed, species, { ...BORN, shown: true }) }), told = `${species} ${JSON.stringify(dragon.look)}`, name = KIND_FORMS[dragon.species], { rig, surface, count } = bodyFor(name);
            assert.equal(formFor(dragon), name, told);
            const { index, bones, lists: { position: [positions], normal: [normals], skinIndex: [held] } } = netOf({ rig, surface, fins: Infinity, lines: null }, dragon, { growth: wildGrowth(seed), colours: tintOf(dragon) }), net = { index, bones, positions, normals, held }, points = positions.length / 3; // as it is drawn
            assert.ok(net.positions.every((value) => Math.abs(value) < 2.8) && net.normals.every(Number.isFinite), told);
            assert.ok(net.index.every((corner) => corner < points) && net.held.every((bone) => bone < count), told);
            assert.ok(net.index.length / 3 < 6200, `${told}: ${net.index.length / 3} triangles`);
            for (const { key, at } of net.bones) assert.ok(at.every(Number.isFinite), `${told}: ${key}`);
            const legs = net.bones.filter(({ key }) => /^hind[12]L/.test(key)).map(({ at }) => at[1]);
            assert.ok(legs[0] > legs[1] && legs[1] > 0.05, `${told}: its legs are long enough`);
            const paw = (name) => net.bones.find(({ key }) => key === name).at[1];
            const lowest = surface.pieces.reduce((low, piece, k) => (piece === PIECE.body && /^hind4/.test(net.bones[surface.bones[k * 4]].key) ? Math.min(low, net.positions[k * 3 + 1]) : low), 9);
            assert.ok(Math.abs(lowest) < 0.004, `${told}: it stands on the ground, ${lowest}`);
            assert.ok(paw('hind4L') < HANDS_FROM && paw('fore4L') > HANDS_FROM + 0.05, `${told}: it has hands, no forepaws`);
        }
    }
}
