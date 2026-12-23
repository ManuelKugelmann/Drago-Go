import test from 'node:test';
import assert from 'node:assert/strict';
import { keyWay, wheelWay } from '../src/parallax/mousePan.js';
import { cameraShift, hollowShift, layerScale, layerShift, layerWidth } from '../src/parallax/maths.js';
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

test('at zoom 1 the camera shows every layer where panning has it', () => {
    const range = 1190 - 360;
    for (const speed of [0.12, 0.35, 1, 1.42]) for (const share of [0, 0.4, 1]) {
        const { from, to } = layerShift(360, 1190, speed), scale = layerScale(speed, 1);
        assert.equal(scale, 1);
        assert.ok(Math.abs(cameraShift({ speed, scale, pan: range * share, mid: 180, start: 0 }) - (from + (to - from) * share)) < 1e-9);
    }
});

test('the point the camera looks at is in the middle of the picture, at every zoom', () => {
    for (const zoom of [1, 1.6, 2.5]) {
        const point = 700, pan = point - 180, scroll = 300; // the scene was scrolled to 300 before the camera took over
        const shift = cameraShift({ speed: 1, scale: layerScale(1, zoom), pan, mid: 180, start: 0, rest: -scroll });
        assert.ok(Math.abs(-scroll + shift + point * zoom - 180) < 1e-9);
    }
});

test('going closer, near layers grow faster than far ones, until the camera is through them', () => {
    const at = (zoom) => [0.12, 0.35, 1, 1.2, 1.42].map((speed) => layerScale(speed, zoom));
    for (const zoom of [1.3, 2, 2.5]) at(zoom).reduce((before, scale) => { assert.ok(scale > before); return scale; }, 1);
    assert.equal(Math.round(layerScale(1, 2.5) * 1000), 2500, 'the ground is as large as asked');
    assert.equal(layerScale(1.42, 4), Infinity);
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
