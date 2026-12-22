import test from 'node:test';
import assert from 'node:assert/strict';
import { hollowShift, layerShift, layerWidth } from '../src/parallax/maths.js';

const VIEWS = [[360, 1190], [412, 1500], [1200, 1300], [900, 700]]; // view and scene width in px; the last scene is narrower than the view

test('a layer fills the view at both ends of the pan, whatever its speed', () => {
    for (const [view, scene] of VIEWS) for (const speed of [0, 0.12, 0.45, 0.75, 1, 1.3]) {
        const { from, to } = layerShift(view, scene, speed), width = layerWidth(view, scene, speed);
        assert.equal(from, 0);
        assert.ok(width + to >= view - 1e-9, `speed ${speed}: an empty edge on the right`);
    }
});

test('a layer at speed 1 keeps step with the ground, a far one moves less, a near one more', () => {
    const shift = (speed) => layerShift(360, 1190, speed).to;
    assert.equal(shift(1), -(1190 - 360));
    assert.ok(shift(0.3) > shift(1) && shift(1.3) < shift(1));
    assert.equal(shift(0), 0);
});

test('the wall of a hollow stands in its place when the hollow is in the middle of the view', () => {
    const one = { x: 500, width: 280, view: 360, scene: 1190, depth: 0.16 };
    const { from, to } = hollowShift(one), range = one.scene - one.view, middle = one.x + one.width / 2 - one.view / 2;
    assert.ok(Math.abs(from + (to - from) * (middle / range)) < 1e-9);
    assert.ok(to > from, 'what lies behind follows the eye');
});

test('while a hollow can be seen its wall never leaves an empty edge', () => {
    for (const [view, scene] of VIEWS) for (const x of [0, 220, 505]) {
        const width = 270, { from, to, reach } = hollowShift({ x, width, view, scene, depth: 0.16 }), range = Math.max(0, scene - view);
        for (let pan = 0; pan <= range; pan += 10) {
            if (x + width < pan || x > pan + view) continue; // out of sight
            const shift = range ? from + (to - from) * (pan / range) : from;
            assert.ok(Math.abs(shift) <= reach + 1e-9, `pan ${pan}`);
        }
    }
});
