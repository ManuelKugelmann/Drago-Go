import test from 'node:test';
import assert from 'node:assert/strict';
import { camera, drape, groundAt, levelRight, project, rayThrough, sheetAcross, unitsPerScreen } from '../src/scene3d/maths.js';

const near = (a, b, slack = 1e-6) => Math.abs(a - b) < slack;
const view = camera({ eye: [0.4, 1.5, 7], target: [0, -1.6, -3], fovY: (40 * Math.PI) / 180, aspect: 360 / 640 });

test('what the camera looks at is in the middle of the screen, and nearer things are lower', () => {
    const middle = project(view, view.target);
    assert.ok(near(middle.x, 0) && near(middle.y, 0));
    assert.ok(project(view, [0, 0, 4]).y < project(view, [0, 0, -2]).y);
    assert.ok(project(view, [2, 0, 0]).x > project(view, [-2, 0, 0]).x);
    assert.ok(project(view, [0, 0, -3]).depth > project(view, [0, 0, 3]).depth);
});

test('a point of the ground is found again from where it is seen on the screen', () => {
    for (const point of [[0, 0, 0], [1.7, 0, -2.5], [-3, 0, 4]]) {
        const seen = project(view, point), found = groundAt(view, seen.x, seen.y);
        assert.ok(found.every((value, i) => near(value, point[i], 1e-6)), `${point} -> ${found}`);
    }
});

test('above the horizon there is no ground', () => {
    assert.equal(groundAt(view, 0, 1), null);
    assert.ok(rayThrough(view, 0, 1)[1] > 0);
});

test('a billboard sized from its height on the screen comes out that high', () => {
    const feet = [0.5, 0, -1], share = 0.3; // 30 % of the screen height
    const high = unitsPerScreen(view, feet) * share;
    // an upright sheet facing the camera: its top lies along the camera's own up direction
    const top = feet.map((value, i) => value + view.up[i] * high);
    assert.ok(near((project(view, top).y - project(view, feet).y) / 2, share, 1e-6));
});

test('a draped picture has its floor line on the given height and covers the top and the sides with room to spare', () => {
    for (const floor of [0.42, 0.6, 0.7]) {
        for (const aspect of [360 / 640, 412 / 915, 800 / 600]) {
            const sheet = drape({ floor, lineY: 0.4, aspect, pictureAspect: 768 / 1344 });
            assert.ok(near(sheet.v(0.4), floor));
            for (const edge of [-1.08, 1.08]) {
                assert.ok(sheet.u(edge) >= -1e-9 && sheet.u(edge) <= 1 + 1e-9, `u ${floor} ${aspect}`);
            }
            assert.ok(sheet.v(1.08) >= -1e-9 && sheet.v(1.08) <= 1, `v ${floor} ${aspect}`);
            assert.ok(sheet.v(1) < sheet.v(-1), 'the top of the screen shows the top of the picture');
        }
    }
});

test('the ground under a point of the screen, seen through a window', async () => {
    const { windowCamera } = await import('../src/scene3d/maths.js');
    const view = windowCamera({ eye: [0.3, 1.75, 8], window: { left: -2, right: 1.6, top: 3, bottom: -2 }, near: 0.1, far: 100 });
    for (const at of [[0.4, 0, 2.5], [-1, 0, -6]]) {
        const { x, y } = project(view, at), found = groundAt(view, x, y);
        at.forEach((one, i) => assert.ok(Math.abs(one - found[i]) < 1e-6));
    }
    assert.equal(groundAt(view, 0, 1), null);
});

test('an upright picture keeps the facing of the camera at rest, unless it turns or stands like a wall', () => {
    const look = (eye) => camera({ eye, target: [0, 1, 0], fovY: 1, aspect: 1 });
    const rest = levelRight(look([0, 1.7, 8])), now = levelRight(look([3, 2.5, 8]));
    const close = (a, b) => a.forEach((value, i) => assert.ok(Math.abs(value - b[i]) < 1e-9, `${a} is not ${b}`));
    close(rest, [1, 0, 0]); // looking along -z a picture lies along x
    assert.ok(Math.abs(Math.hypot(...now) - 1) < 1e-9 && now[1] === 0 && now[2] < -0.3, 'for an eye that has gone to the right its right end lies farther back, level with the ground');
    assert.equal(sheetAcross({}, now, null), now, 'no rest known: it faces the camera');
    assert.equal(sheetAcross({}, now, rest), rest, 'it keeps the facing of the rest');
    assert.equal(sheetAcross({ turns: true }, now, rest), now, 'a picture that turns goes on facing the camera');
    const wall = [0, 0, -1];
    assert.equal(sheetAcross({ across: wall, turns: true }, now, rest), wall, 'a wall stands as it was put');
});
