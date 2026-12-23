import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POINTS } from '../src/data/dragonPoints.js';
import { DRAWN, SHAPES } from '../src/data/dragonShapes.js';
import { swell } from '../src/dragons/painted/body.js';
import { drawnOf, placesAhead, placesOf, spotsOf } from '../src/dragons/painted/shape.js';

test('without a shape, or with one nobody knows, nothing changes', () => {
    for (const look of [undefined, null, {}, { shape: 'cube' }, { shape: 'constructor' }]) assert.deepEqual(spotsOf(look), []);
});

test('every spot of a shape is known in the standing and the sitting painting of every species', () => {
    for (const [name, spots] of Object.entries(SHAPES)) for (const { at } of spots) for (const [species, poses] of Object.entries(POINTS)) for (const pose of ['stand', 'sit']) assert.ok(poses[pose][at], `${name}: ${at} of ${species}, ${pose}`);
});

test('a picture never folds over: neighbours stay in their order', () => {
    const step = 0.01;
    for (const [name, spots] of Object.entries(SHAPES)) for (const [species, { stand }] of Object.entries(POINTS)) {
        const places = placesOf(spots, (spot) => stand[spot]);
        for (let y = 0.1; y < 0.95; y += 0.05) for (let x = 0.1; x < 0.95; x += step) {
            assert.ok(swell([x + step, y], places)[0] > swell([x, y], places)[0], `${name} on ${species}: across`);
            assert.ok(swell([y, x + step], places)[1] > swell([y, x], places)[1], `${name} on ${species}: down`);
        }
    }
});

test('the feet stay on the ground', () => {
    for (const [name, spots] of Object.entries(SHAPES)) for (const [species, { stand }] of Object.entries(POINTS)) {
        const [x, y] = stand.foot;
        assert.ok(Math.abs(swell([x, y + 0.02], placesOf(spots, (spot) => stand[spot]))[1] - y - 0.02) < 0.02, `${name} on ${species}`);
    }
});

test('seen from ahead both sides change alike, to less than a pixel', () => { // the spots are gone through one after the other
    for (const spots of Object.values(SHAPES)) {
        const places = placesAhead(spots);
        for (let across = 0; across < 0.5; across += 0.02) for (let up = 0; up < 1.1; up += 0.05) {
            const [x, y] = swell([across, up], places), [other, same] = swell([-across, up], places);
            assert.ok(Math.hypot(x + other, y - same) < 0.006);
        }
    }
});

test('a spot the picture does not show is left out', () => assert.deepEqual(placesOf([{ at: 'tail', reach: 0.1 }], () => undefined), []));

test('only shapes that reach higher than the paintings are drawn a little smaller', () => {
    assert.equal(drawnOf(undefined), 1);
    assert.equal(drawnOf({ shape: 'toString' }), 1);
    for (const shape of Object.keys(SHAPES)) assert.ok(drawnOf({ shape }) === 1 || (Object.hasOwn(DRAWN, shape) && DRAWN[shape] >= 0.94 && DRAWN[shape] < 1), shape);
    assert.ok(Object.keys(DRAWN).every((shape) => Object.hasOwn(SHAPES, shape)));
});
