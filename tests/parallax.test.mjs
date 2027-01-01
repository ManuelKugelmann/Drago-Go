import test from 'node:test';
import assert from 'node:assert/strict';
import { keyWay, wheelWay } from '../src/parallax/mousePan.js';
import { layerShift, layerWidth } from '../src/parallax/maths.js';
import { LIGHTS } from '../src/data/light.js';
import { matrixOf } from '../src/parallax/light.js';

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

test('wheel and arrow keys pan sideways; a sideways turn is left to the browser', () => {
    assert.equal(wheelWay({ deltaX: 0, deltaY: 100, deltaMode: 0 }, 1000), 100);
    assert.equal(wheelWay({ deltaX: 0, deltaY: -3, deltaMode: 1 }, 1000), -120);
    assert.equal(wheelWay({ deltaX: 0, deltaY: 1, deltaMode: 2 }, 1000), 1000);
    assert.equal(wheelWay({ deltaX: 30, deltaY: 4, deltaMode: 0 }, 1000), 0);
    assert.ok(keyWay('ArrowRight', 1000) > 0);
    assert.equal(keyWay('ArrowLeft', 1000), -keyWay('ArrowRight', 1000));
    assert.equal(keyWay('ArrowUp', 1000), 0);
});

test('the light of the hour as a colour filter: white takes on its colour, by day nothing changes', () => {
    const seen = (light, [r, g, b]) => { const m = matrixOf(light); return [0, 1, 2].map((row) => m[row * 5] * r + m[row * 5 + 1] * g + m[row * 5 + 2] * b); };
    const near = (a, b) => a.forEach((part, i) => assert.ok(Math.abs(part - b[i]) < 1e-9, `${a} | ${b}`));
    assert.equal(matrixOf(LIGHTS.night.place).length, 20);
    near(seen(LIGHTS.day.place, [0.2, 0.7, 0.4]), [0.2, 0.7, 0.4]);
    near(seen(LIGHTS.night.place, [1, 1, 1]), LIGHTS.night.place.slice(0, 3));
    near(seen([1, 1, 1, 1], [1, 0, 0]), [0.3, 0.3, 0.3]); // all colour gone, only brightness is left
});
