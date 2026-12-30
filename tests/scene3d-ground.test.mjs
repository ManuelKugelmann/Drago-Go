import test from 'node:test';
import assert from 'node:assert/strict';
import { facing, groundMesh, hill, seenAt, smooth } from '../src/scene3d/ground.js';
import { project, windowCamera } from '../src/scene3d/maths.js';

const height = hill({ slope: 0.5, crest: -7, round: 3 }), eye = [0, 4.6, 12], window = { left: -2.5, right: 2.5, top: 5.8, bottom: -3.2 };
const near = (a, b, gap = 1e-3) => assert.ok(Math.abs(a - b) < gap, `${a} is not ${b}`);

test('the hill rises to its crest and falls behind it', () => {
    assert.ok(height(0, -2) > height(0, 0) && height(0, -5) > height(0, -2));
    assert.ok(height(0, -7) > height(0, -9) && height(0, -9) > height(0, -12));
    near(Math.hypot(...facing(height, 1, -3)), 1);
    assert.ok(facing(height, 0, -2)[2] > 0.2, 'the slope faces the child');
});

test('what is seen at a point of the window lies on the ground and is seen exactly there', () => {
    const view = windowCamera({ eye, window, near: 0.1, far: 100 });
    for (const [across, down] of [[0.1, 0.95], [0.5, 0.7], [0.87, 0.4], [0.2, 0.45]]) {
        const place = seenAt(height, { eye, window }, across, down), seen = project(view, place);
        near(place[1], height(place[0], place[2]));
        near((seen.x + 1) / 2, across);
        near((1 - seen.y) / 2, down);
    }
    assert.equal(seenAt(height, { eye, window }, 0.5, 0.02), null, 'the sky is no ground');
});

test('the ground is whole triangles with a colour for every corner, a soft line goes through its places', () => {
    const line = smooth([[-2, 1], [2, 0.5], [2, -1.5], [-2, -2]]);
    const { positions, uvs, colors } = groundMesh(height, { left: -4, right: 4, near: 3, far: -9, paint: () => [1, 1, 1] }), corners = positions.length / 3;
    assert.ok(corners > 0 && corners % 3 === 0 && uvs.length === corners * 2 && colors.length === corners * 4);
    assert.ok([...positions, ...uvs, ...colors].every(Number.isFinite));
    assert.deepEqual(line.at(-1), [-2, -2]);
    near(line[8][0], 2);
});
