import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cameraOn, dragonOn } from '../src/base/world/flight.js';
import { WORLDS } from '../src/data/worlds.js';

test('the camera flies from outside through the opening to the dragon', () => {
    for (const { flight, frame } of Object.values(WORLDS)) {
        assert.deepEqual(cameraOn(flight, 0), flight.outside);
        assert.deepEqual(cameraOn(flight, 1), flight.close);
        assert.ok(flight.outside.eye[2] > frame.z && flight.close.eye[2] < frame.z);
        let last = Infinity;
        for (let at = 0; at <= 1; at += 0.05) { const z = cameraOn(flight, at).eye[2]; assert.ok(z <= last); last = z; }
    }
});

test('the dragon walks from its nest to the front and never into the camera', () => {
    for (const { flight } of Object.values(WORLDS)) {
        assert.deepEqual(dragonOn(flight, 0), { at: flight.nest, walking: false });
        assert.deepEqual(dragonOn(flight, 1), { at: flight.front, walking: false });
        for (let at = 0; at <= 1; at += 0.05) {
            const { at: spot } = dragonOn(flight, at);
            assert.ok(spot[1] >= 0);
            assert.ok(cameraOn(flight, at).eye[2] - spot[2] > 3);
        }
    }
});
