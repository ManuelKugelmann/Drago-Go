// The child puts its pin right where the device is wrong about the place.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { distanceMeters, offset } from '../src/map/geo.js';
import { createNudge, pullable, within } from '../src/map/nudge.js';

const FIX = { lat: 10, lon: 20, accuracy: 12 };

test('the pin stays where it was pulled to, and goes along with the next fixes', () => {
    const nudge = createNudge(), to = offset(FIX, 25, 70), later = { ...offset(FIX, 30, 200), accuracy: 12 };
    assert.ok(distanceMeters(nudge.at(FIX), FIX) < 0.01);
    nudge.pull(FIX, to);
    assert.ok(distanceMeters(nudge.at(FIX), to) < 0.1);
    assert.ok(distanceMeters(nudge.at(later), offset(later, 25, 70)) < 0.2);
    assert.equal(nudge.at(later).accuracy, 12);
});

test('it goes no farther than the device may be off, and the correction fades on the way', () => {
    assert.equal(pullable(5), 40);
    assert.equal(pullable(30), 60);
    assert.equal(pullable(500), 120);
    assert.ok(Math.abs(distanceMeters(FIX, within(FIX, offset(FIX, 900, 10))) - 40) < 0.2);
    const nudge = createNudge();
    nudge.pull(FIX, offset(FIX, 32, 70));
    for (let i = 0; i < 20; i++) nudge.walked(10);
    assert.ok(Math.abs(distanceMeters(nudge.at(FIX), FIX) - 16) < 0.2);
});
