import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cameraOn, dragonOn, facingAt } from '../src/base/world/flight.js';
import { existsSync } from 'node:fs';
import { KIN, ROOMS } from '../src/data/base.js';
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

test('every kind with a cavern of its own has a world, and every cavern a picture of what is seen through its opening', () => {
    for (const kind of Object.keys(KIN.names)) assert.ok(WORLDS[`cave-${kind}`], kind);
    for (const view of [...ROOMS.map((room) => room.view).filter(Boolean), ...Object.keys(KIN.names).map((kind) => `cave-${kind}`)]) assert.ok(existsSync(new URL(`../public/art/base/view-${view}.webp`, import.meta.url)), view);
});

test('every world names what it is made of, and nothing stands in the way of the dragon', () => {
    for (const [id, world] of Object.entries(WORLDS)) {
        const { flight, things, others, picture } = world, wall = picture.wall;
        for (const file of [`${picture.art}.webp`, `deep/${picture.deep}.json`, ...things.map((thing) => `${thing.art}.webp`)]) assert.ok(existsSync(new URL(`../public/art/${file}`, import.meta.url)), `${id}: ${file}`);
        assert.ok(flight.nest[2] > wall && flight.front[2] > flight.nest[2], id);
        // only something small may stand on its way: before its toes, where it comes to a halt
        const byFeet = ({ z, height }) => height < 0.4 && z > flight.front[2] && z < flight.front[2] + 0.4;
        for (const thing of things) assert.ok((Math.abs(thing.x) > 1.2 || byFeet(thing)) && thing.z > wall, `${id}: ${thing.art} stands on the way`);
        assert.equal(others.length, 2, id);
    }
});

test('every cavern where dragons live has its own world', () => {
    for (const room of ROOMS.filter((one) => one.slots.length && one.id !== 'nest')) assert.ok(WORLDS[room.id], room.id);
});

test('the dragon shows its face when it comes and its back when it goes, and stands still at both ends', () => {
    for (const { flight } of Object.values(WORLDS)) {
        assert.deepEqual([facingAt(flight, 0, true), facingAt(flight, 1, true)], ['right', 'right']);
        assert.deepEqual([facingAt(flight, 0.6, true), facingAt(flight, 0.6, false)], ['front', 'back']);
    }
});
