import test from 'node:test';
import assert from 'node:assert/strict';
import { asPictured, closer, glance, sideOf } from '../src/map/three/stance.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test('a dragon turns the short way round, also where the angle jumps', () => {
    near(glance(0, 0, 1, Math.PI), Math.PI / 2);
    near(glance(0, 0, -1, Math.PI), -Math.PI / 2);
    near(glance(3, Math.cos(-3), Math.sin(-3), Math.PI), 2 * Math.PI - 6);
    near(glance(7 * Math.PI, -1, 0, Math.PI), 0);
});

test('its head goes no farther than a neck can turn', () => {
    assert.ok(glance(0, -1, 0.1) > 1 && glance(0, -1, 0.1) < 1.3);
    assert.equal(glance(0, -1, -0.1), -glance(0, -1, 0.1));
});

test('a step goes towards the goal and never past it', () => {
    assert.equal(closer(0, 1, 0.25), 0.25);
    assert.equal(closer(1, 0, 0.25), 0.75);
    assert.equal(closer(0.9, 1, 0.25), 1);
    assert.equal(closer(1, 1, 0.25), 1);
});

test('a body begins as it stands in its picture, and a picture as its body stood, wherever the map is turned', () => {
    for (let turned = 0; turned < 6.3; turned += 0.7) {
        const right = [Math.cos(turned), Math.sin(turned)], towards = [right[1], -right[0]]; // to who looks at the map
        for (const side of [1, -1]) {
            const heading = asPictured(side, right), points = [Math.cos(heading), Math.sin(heading)], along = ([x, y]) => points[0] * x + points[1] * y;
            assert.ok(along(right) * side > 0.9 && along(towards) > 0.3, `${turned} ${side}`);
            assert.equal(sideOf(heading, right), side);
        }
    }
});
