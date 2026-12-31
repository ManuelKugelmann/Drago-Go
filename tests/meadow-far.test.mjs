// What hangs behind a hill, the sky of the first questions or the backdrop of a land: a painting that is wide enough for the window, never one beside its own mirror image.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { project, windowCamera } from '../src/scene3d/maths.js';
import { LIES_IN, farBehind } from '../src/data/backdrops.js';
import { EYE, FAR, TALL, farFor, leanOn } from '../src/data/schoolway.js';

test('from wherever the eye leans, the window ends inside the painting behind the hill', () => {
    for (const far of [FAR, ...Object.keys(LIES_IN).map(farBehind)]) for (const { top, bottom } of Object.values(TALL)) for (const shape of [360 / 780, 360 / 640, 800 / 1280, 1, 16 / 9, 780 / 360, 21 / 9, 32 / 9]) {
        const shows = (top - bottom) * shape, { art, wide, tall } = farFor(shows, far), window = { left: -shows / 2, right: shows / 2, top, bottom }, middle = (shows * (far.aside ?? 0) * (EYE[2] - far.z)) / EYE[2]; // as in scene3d/hillside.js
        assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
        for (const side of [-1, 0, 1]) {
            const view = windowCamera({ eye: [side * leanOn(shows), EYE[1], EYE[2]], window, near: 0.1, far: 120 });
            const [left, right] = [-1, 1].map((edge) => project(view, [middle + (edge * wide) / 2, far.foot + tall, far.z]));
            assert.ok(left.x <= -1 && right.x >= 1 && left.y >= 1, `${shape.toFixed(2)} ${side}: ${left.x.toFixed(2)} .. ${right.x.toFixed(2)}, up to ${left.y.toFixed(2)}`);
        }
    }
    assert.equal(farFor(9 * (360 / 780)).art, FAR.paintings[0].art, 'a phone held upright needs no wide one');
});
