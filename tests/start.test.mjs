import { test } from 'node:test';
import assert from 'node:assert/strict';
import { project, windowCamera } from '../src/scene3d/maths.js';
import { EYE, distanceAt, shiftOf, windowOn } from '../src/start/window.js';

const PAINTING = { horizon: 0.505, slope: 2, columns: 48, rows: 84, aspect: 48 / 84 };
const TOP = 0.582;
const SCREENS = [[360, 640], [412, 892], [740, 340], [1440, 900]];

/** Where the page's own background has a spot of the painting: center 58.2% / cover. */
function onThePage(u, v, width, height) {
    const tall = Math.max(height, width / PAINTING.aspect), wide = tall * PAINTING.aspect;
    return [(width - wide) * 0.5 + u * wide, (height - tall) * TOP + v * tall];
}
const px = ({ x, y }, width, height) => [((x + 1) / 2) * width, ((1 - y) / 2) * height];

test('with the eye at rest the painting in depth lies exactly on the painting of the page', () => {
    for (const [width, height] of SCREENS) {
        const { hung, window } = windowOn(PAINTING, TOP, width, height), view = windowCamera({ eye: EYE, window, near: 0.1, far: 100 });
        for (const [u, v] of [[0, 0], [1, 0], [0.5, 0.505], [0.3, 0.6], [1, 1]]) {
            const seen = px(project(view, [(u - 0.5) * hung.wide, EYE[1] + (PAINTING.horizon - v) * hung.high, 0]), width, height), wanted = onThePage(u, v, width, height);
            wanted.forEach((one, i) => assert.ok(Math.abs(one - seen[i]) < 0.01, `${width}x${height} ${u} ${v}: ${seen} instead of ${wanted}`));
        }
    }
});

test('the dragon moves as the hill under its feet does', () => {
    const [width, height] = [412, 892], near = new Uint8Array(49 * 85).fill(128), { hung, unit, window } = windowOn(PAINTING, TOP, width, height);
    const distance = distanceAt(PAINTING, near, TOP, width, height, { x: 200, y: 500 }), aside = 0.4;
    const x = (eye) => px(project(windowCamera({ eye: [eye, EYE[1], EYE[2]], window, near: 0.1, far: 100 }), [0, 0, EYE[2] - distance]), width, height)[0];
    assert.ok(Math.abs(x(aside) - x(0) - shiftOf(aside, distance) / unit) < 0.01);
    assert.equal(shiftOf(aside, EYE[2]), 0, 'what stands in the plane of the window stays where it is');
    assert.ok(Math.abs(distance - (2 * EYE[1] * EYE[2]) / (hung.high * (128 / 255))) < 1e-9, 'as far away as the relief has it');
});
