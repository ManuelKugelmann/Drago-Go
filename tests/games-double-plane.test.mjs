import test from 'node:test';
import assert from 'node:assert/strict';
import { planeMap, sideOf } from '../src/games/double/plane.js';

// A field one unit wide that lies on the floor: turned back by `tilt` round its near edge and seen from `far` away.
function seenFrom(tilt, far) {
    const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
    return ([u, v]) => { // u, v: from the field's middle, v towards the child
        const along = 0.5 - v, near = far / (far + along * sin); // how far up the field from its near edge
        return [200 + 300 * u * near, 500 - 300 * along * cos * near];
    };
}
const MARKS = [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([u, v]) => [u * 0.46, v * 0.46]);
const close = (a, b) => Math.abs(a - b) < 1e-6;

test('a point of the window is found on the lying field, wherever on it', () => {
    const see = seenFrom(0.9, 6), map = planeMap(MARKS.map(see), MARKS);
    for (const at of [[0, 0], [0.3, -0.45], [-0.5, 0.5], [0.12, 0.2], [-0.4, -0.1], [1.4, -0.3]]) {
        const [u, v] = map(...see(at));
        assert.ok(close(u, at[0]) && close(v, at[1]), `${at} -> ${u}, ${v}`);
    }
});

test('a tap near the far edge, a little beside the middle, rolls the balls away and not to the side, though the window shows it otherwise', () => {
    const see = seenFrom(0.95, 6), map = planeMap(MARKS.map(see), MARKS);
    const [x, y] = see([0.3, -0.45]), [middleX, middleY] = see([0, 0]);
    assert.ok(Math.abs(x - middleX) > Math.abs(y - middleY), 'in the window it lies further to the side than up');
    assert.equal(sideOf(map(x, y)), 'up');
    assert.equal(sideOf(map(...see([0.3, -0.2]))), 'right');
    assert.equal(sideOf(map(...see([-0.3, 0.1]))), 'left');
    assert.equal(sideOf(map(...see([0.1, 0.4]))), 'down');
});

test('a field that is not turned at all is its own map', () => {
    const map = planeMap([[100, 20], [100, 180], [20, 100], [180, 100]], [[0, -1], [0, 1], [-1, 0], [1, 0]]);
    const [u, v] = map(140, 60);
    assert.ok(close(u, 0.5) && close(v, -0.5));
});

test('above the line where the field runs out of sight there is nothing of it', () => {
    const see = seenFrom(1.2, 1.5), map = planeMap(MARKS.map(see), MARKS);
    const horizon = 500 - 300 * (1.5 / Math.tan(1.2)); // where the field would end if it went on for ever
    assert.equal(map(200, horizon - 5), null);
    assert.equal(map(40, horizon - 200), null);
    assert.ok(map(200, horizon + 5)[1] < -3, 'just below it: far away on the field');
});

test('marks that lie in one line make no map', () => {
    assert.equal(planeMap([[0, 0], [1, 1], [2, 2], [3, 3]], [[0, -1], [0, 1], [-1, 0], [1, 0]]), null);
});
