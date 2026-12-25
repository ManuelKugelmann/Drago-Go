import test from 'node:test';
import assert from 'node:assert/strict';
import { closer, glance } from '../src/map/three/stance.js';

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
