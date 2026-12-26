import test from 'node:test';
import assert from 'node:assert/strict';
import { ashore } from '../src/map/ashore.js';
import { HOLLOW } from '../src/data/hollowWorld.js';
import { distanceMeters, offset } from '../src/map/geo.js';

const HERE = HOLLOW.start, east = (metres) => offset(HERE, metres, 90);
/** A lake from 50 m to 150 m east of here, with a bridge over it or without. */
const view = (bridge = false) => ({ under(lat, lon) {
    const away = distanceMeters(HERE, { lat, lon }), lake = { layer: 'water', class: 'lake' };
    return away > 50 && away < 150 ? [...(bridge ? [{ layer: 'transportation', class: 'path' }] : []), lake] : [{ layer: 'landcover', class: 'grass' }];
} });

test('a way ends on the shore, not on the lake', () => {
    const stop = ashore(view(), HERE, east(100)), away = distanceMeters(HERE, stop);
    assert.ok(away > 40 && away < 50, `${away}`);
    assert.ok(distanceMeters(stop, east(away)) < 0.5, 'in the same direction');
});

test('on dry ground it leads where it was tapped, also on the far side and on a bridge', () => {
    for (const [seen, to] of [[view(), east(30)], [view(), east(180)], [view(true), east(100)], [{ under: () => null }, east(100)]]) assert.equal(ashore(seen, HERE, to), to);
});

test('who stands in the water gets out of it', () => {
    const to = east(120);
    assert.equal(ashore(view(), east(90), to), to);
});
