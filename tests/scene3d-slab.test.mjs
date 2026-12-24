import test from 'node:test';
import assert from 'node:assert/strict';
import { slabMesh, standsAt } from '../src/scene3d/slab.js';
import { readFileSync } from 'node:fs';
import { PLACES, STAGE } from '../src/data/meetings.js';

const near = (a, b, gap = 1e-9) => assert.ok(Math.abs(a - b) < gap, `${a} is not ${b}`);
const eye = [0.4, 1.75, 8], given = { eye, at: [0.7, -2], wide: 1.7, shape: 2.8, top: 0.7 };
const cornersOf = ({ mesh: { positions, uvs } }) => Array.from({ length: positions.length / 3 }, (_, i) => ({ at: positions.slice(i * 3, i * 3 + 3), uv: uvs.slice(i * 2, i * 2 + 2) }));

test('from where the eye rests the slab looks as its painting does standing upright', () => {
    const slab = slabMesh(given), tall = given.wide / given.shape;
    const [left, top] = [Math.min, Math.max].map((most, i) => most(...cornersOf(slab).filter(({ at }) => at[2] === slab.front).map(({ at }) => at[i])));
    for (const { at, uv } of cornersOf(slab)) {
        const share = (eye[2] - slab.front) / (eye[2] - at[2]), seen = [0, 1].map((i) => eye[i] + (at[i] - eye[i]) * share); // where its ray goes through the plane of the front
        near(seen[0], left + uv[0] * given.wide);
        near(seen[1], top + (given.top - uv[1]) * tall);
    }
});

test('its upper side lies level around its place, its front stands under the near edge down to the ground', () => {
    const slab = slabMesh(given), corners = cornersOf(slab), above = corners.filter(({ uv }) => uv[1] <= given.top), under = corners.filter(({ uv }) => uv[1] >= given.top);
    for (const { at } of above) near(at[1], slab.high);
    for (const { at } of under) { near(at[2], slab.front); assert.ok(at[1] > -1e-9 && at[1] < slab.high + 1e-9); }
    assert.ok(under.some(({ at }) => Math.abs(at[1]) < 1e-9));
    const depths = above.map(({ at }) => at[2]), nearest = Math.min(...depths.map((depth) => Math.abs(depth - given.at[1]))); // the row of the net next to the middle
    const sides = above.filter(({ at }) => Math.abs(Math.abs(at[2] - given.at[1]) - nearest) < 1e-9).map(({ at }) => at[0]);
    near(Math.max(...depths), slab.front);
    near((Math.max(...depths) + Math.min(...depths)) / 2, given.at[1]);
    near(Math.max(...depths) - Math.min(...depths), slab.deep);
    assert.ok(Math.abs((Math.max(...sides) + Math.min(...sides)) / 2 - given.at[0]) < 0.02); // that row lies beside the middle, not on it
    assert.ok(slab.across > given.wide && slab.deep > 0 && slab.high > 0);
    assert.equal(slab.mesh.colors.length / 4, slab.mesh.positions.length / 3);
});

test('one stands on a slab as high as it is, on the ground beside it, and nowhere is a step', () => {
    const slab = slabMesh(given), [x, z] = given.at;
    assert.equal(standsAt([], x, z), 0);
    assert.equal(standsAt([slab], x, z), slab.high);
    assert.equal(standsAt([slab], x + slab.across * 0.3, z), slab.high);
    assert.equal(standsAt([slab], x + slab.across / 2 + 0.01, z), 0);
    assert.equal(standsAt([slab], x, z - slab.deep), 0);
    let last = slab.high;
    for (let far = 0; far <= 1.2; far += 0.01) { const now = standsAt([slab], x, z + (far * slab.deep) / 2); assert.ok(now <= last + 1e-12 && last - now < slab.high * 0.06); last = now; }
});

/** Width by height of a picture in public/art/, read from the head of its file (WebP with VP8X: 24 bits each, less one, from byte 24). */
function shapeOf(art) {
    const file = readFileSync(new URL(`../public/art/${art}.webp`, import.meta.url));
    assert.equal(file.toString('latin1', 12, 16), 'VP8X', art);
    return (file.readUIntLE(24, 3) + 1) / (file.readUIntLE(27, 3) + 1);
}

test('the stones of the meeting places lie lower than the eye and where a dragon stands', () => {
    const spots = [[0, 0], [STAGE.far[0], STAGE.far[2]]];
    for (const [id, place] of Object.entries(PLACES)) {
        for (const stone of place.stones ?? []) {
            const slab = slabMesh({ eye: STAGE.eye, at: [stone.x, stone.z], wide: stone.wide, shape: shapeOf(stone.art), top: stone.top });
            assert.ok(slab.high > 0.05 && slab.high < 0.4 && Number.isFinite(slab.deep), `${id}: ${slab.high}`);
            assert.ok(spots.some(([x, z]) => standsAt([slab], x, z) === slab.high), `${id}: no dragon stands on the stone at ${stone.x}, ${stone.z}`);
        }
    }
});
