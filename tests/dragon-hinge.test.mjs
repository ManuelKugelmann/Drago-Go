import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { hinged } from '../src/dragons/form/hinge.js';
import { bonesOf, PIECE, surfaceOf } from '../src/dragons/form/rig.js';

const KINDS = [...new Set(Object.values(KIND_FORMS))];
function formOf(name) {
    const at = `public/art/dragons/form/${name}-coarse`, rig = JSON.parse(readFileSync(`${at}.json`)), raw = readFileSync(`${at}.bin`);
    return { rig, surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), bones: bonesOf(rig.bones) };
}
const shareOf = ({ bones, weights }, i, bone) => { let all = 0; for (let k = i * 4; k < i * 4 + 4; k++) if (bones[k] === bone) all += weights[k]; return all; };

test('its jaw turns far back in the cheek, under its eye, and all of the jaw goes with it', () => {
    for (const name of KINDS) {
        const { rig, surface, bones } = formOf(name), at = Object.fromEntries(bones.map((bone) => [bone.key, bone.at])), jaw = bones.findIndex(({ key }) => key === 'jaw'), { surface: turned, hinge, corner, long } = hinged(surface, bones, at, rig.cut);
        assert.ok(corner[0] - hinge[0] > 0.3 * long && Math.abs(hinge[1] - corner[1]) < 0.1 * long, `${name}: behind the corner of its mouth, as high as that`);
        assert.equal(hinged(surface, bones, at, rig.cut).surface, turned, 'worked out once for a kind');
        let deeper = 0;
        for (let i = 0; i < turned.positions.length / 3; i++) {
            const sum = [0, 1, 2, 3].reduce((all, k) => all + turned.weights[i * 4 + k], 0), before = shareOf(surface, i, jaw), now = shareOf(turned, i, jaw), [x, y] = turned.positions.subarray(i * 3, i * 3 + 2);
            assert.ok(Math.abs(sum - 1) < 0.01, `${name}: ${sum}`);
            if (surface.pieces[i] !== PIECE.body) continue;
            assert.ok(now >= before - 0.01, `${name}: nothing of the jaw stays behind`);
            if (Math.hypot(x - corner[0], y - corner[1]) < 0.03 * long) assert.ok(now < before + 0.1, `${name}: the corner of its mouth stays shut`);
            if (y > corner[1] + 0.08 * long) assert.equal(now, before, `${name}: its skull stays where it is`);
            if (now > before + 0.3) deeper++;
        }
        assert.ok(deeper > 20, `${name}: its cheek goes along at ${deeper} points`);
    }
});

test('icicles at the edge of a jaw go with it, each in one piece', () => {
    const { rig, surface, bones } = formOf('zapfenzahn'), at = Object.fromEntries(bones.map((bone) => [bone.key, bone.at])), jaw = bones.findIndex(({ key }) => key === 'jaw'), { surface: turned, corner } = hinged(surface, bones, at, rig.cut);
    const held = []; // how much the jaw holds each point of what hangs under it
    for (let i = 0; i < surface.pieces.length; i++) if (surface.pieces[i] === PIECE.fins && surface.positions[i * 3] > corner[0] + 0.02 && surface.positions[i * 3 + 1] < corner[1] - 0.04) held.push([shareOf(surface, i, jaw), shareOf(turned, i, jaw)]);
    assert.ok(held.length > 15 && held.every(([before, now]) => now > 0.6 && now >= before - 1e-6), JSON.stringify(held.slice(0, 6)));
});

test('a mouth that is not cut open stays as it is', () => {
    const { surface, bones } = formOf('frostling'), at = Object.fromEntries(bones.map((bone) => [bone.key, bone.at]));
    assert.deepEqual(hinged(surface, bones, at, 0), { surface, hinge: null });
});
