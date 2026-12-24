import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { CLOSE, INSIDE, cameraOn, dragonOn, facingAt, flightIn } from '../src/base/world/flight.js';
import { bowOf, dragonBody, homesIn, restingAt, roomOnWay, thingsIn } from '../src/base/world/room.js';
import { ROOMS } from '../src/data/base.js';
import { WORLDS } from '../src/data/worlds.js';
import { camera, project } from '../src/scene3d/maths.js';
import { gapBetween } from '../src/space/gap.js';
import { posed } from '../src/space/solids.js';

const steps = (from, to) => Array.from({ length: 21 }, (_, i) => from + ((to - from) * i) / 20);

test('the camera flies through the opening, stops where all of the cavern is in sight, and goes on to the dragon', () => {
    for (const { flight, frame, picture } of Object.values(WORLDS)) {
        assert.deepEqual(cameraOn(flight, 0), flight.outside);
        assert.deepEqual(cameraOn(flight, INSIDE), flight.inside);
        assert.deepEqual(cameraOn(flight, CLOSE), flight.close);
        assert.deepEqual(flight.inside.eye, picture.eye);
        assert.ok(flight.outside.eye[2] > frame.z && flight.close.eye[2] < frame.z);
        let last = Infinity;
        for (const at of steps(0, CLOSE)) { const z = cameraOn(flight, at).eye[2]; assert.ok(z <= last); last = z; }
    }
});

test('in a wide window the camera looks closer at the dragons: hardly more than the painting is seen, and every home is in sight', () => {
    for (const [id, world] of Object.entries(WORLDS)) {
        assert.equal(flightIn(world, 360 / 780), world.flight, id);
        for (const aspect of [1, 1.6, 16 / 9, 780 / 360, 844 / 390]) {
            const { eye, target, fov } = flightIn(world, aspect).inside, view = camera({ eye, target, fovY: (fov * Math.PI) / 180, aspect });
            assert.ok(fov < world.flight.inside.fov, id);
            for (const [x, y, z] of homesIn(world)) for (const up of [y, y + 2]) { const at = project(view, [x, up, z]); assert.ok(Math.abs(at.x) < 0.95 && Math.abs(at.y) < 0.98, `${id} at ${aspect.toFixed(2)}: ${at.x.toFixed(2)}, ${at.y.toFixed(2)}`); }
        }
    }
});

test('the dragon comes from its place to the front and never into the camera', () => {
    for (const [id, world] of Object.entries(WORLDS)) for (const home of homesIn(world)) {
        const { front } = world.flight;
        assert.deepEqual(dragonOn(home, front, INSIDE), { at: home, walking: false });
        assert.deepEqual(dragonOn(home, front, CLOSE), { at: front, walking: false });
        for (const at of steps(INSIDE, CLOSE)) assert.ok(cameraOn(world.flight, at).eye[2] - dragonOn(home, front, at).at[2] > 3, id);
    }
});

test('every cavern has a world, a view of it for its opening, and every world the pictures it is made of', () => {
    for (const room of ROOMS) assert.ok(WORLDS[room.view] && existsSync(new URL(`../public/art/base/view-${room.view}.webp`, import.meta.url)), room.id);
    for (const [id, { picture, things }] of Object.entries(WORLDS)) {
        for (const file of [`${picture.art}.webp`, `deep/${picture.deep}.json`, ...things.map((thing) => `${thing.art}.webp`)]) assert.ok(existsSync(new URL(`../public/art/${file}`, import.meta.url)), `${id}: ${file}`);
    }
});

test('each has room for all who live there: no dragon stands in another one, in a bush or in a tree', () => {
    for (const [id, world] of Object.entries(WORLDS)) {
        const homes = homesIn(world), bodies = homes.map((spot) => restingAt(spot)), things = thingsIn(world);
        for (const [i, body] of bodies.entries()) {
            assert.ok(homes[i][2] > world.picture.wall && homes[i][2] < world.flight.inside.eye[2] - 5, `${id}: ${i} is in the painting`);
            for (const [k, other] of bodies.slice(i + 1).entries()) assert.ok(gapBetween(body, other) > 0, `${id}: ${i} and ${i + 1 + k} ${gapBetween(body, other).toFixed(2)}`);
            for (const [k, thing] of things.entries()) assert.ok(gapBetween(body, [thing]) > 0, `${id}: ${i} and ${world.things[k].art} ${gapBetween(body, [thing]).toFixed(2)}`);
        }
    }
});

test('nobody stands in the way of another one in the picture: whole or nearly so is each of them seen', () => {
    for (const [id, world] of Object.entries(WORLDS)) for (const [i, [x, y, tall]] of world.homes.entries()) {
        const long = (part) => (part * 0.8) / (768 / 1344); // a dragon's length as a share of the picture's width
        for (const [k, [otherX, otherY, other]] of world.homes.entries()) {
            if (k === i || other <= tall) continue; // farther back
            const across = Math.min(x + long(tall) / 2, otherX + long(other) / 2) - Math.max(x - long(tall) / 2, otherX - long(other) / 2), up = y - (otherY - other);
            assert.ok(across <= long(tall) * 0.4 || up <= tall * 0.35, `${id}: ${k} hides ${i}`);
        }
        assert.ok(x > 0.15 && x < 0.85 && y > 0.5 && y < 0.88, `${id}: ${i}`);
    }
});

test('a dragon is longer than wide: turned to the child it passes between the others on its way to the front, and stands free there', () => {
    for (const [id, world] of Object.entries(WORLDS)) {
        const homes = homesIn(world), { front } = world.flight;
        for (const [i, home] of homes.entries()) {
            const others = [...homes.filter((_, k) => k !== i).flatMap((spot) => restingAt(spot)), ...thingsIn(world)], bow = bowOf(home, front, others);
            assert.ok(roomOnWay(home, front, others, bow) > 0, `${id}: ${i} touches somebody, bow ${bow}: ${roomOnWay(home, front, others, bow).toFixed(2)}`);
            assert.ok(gapBetween(restingAt(home), posed(dragonBody(), front)) > 0.5, `${id}: ${i} is too near to the one in front`);
            assert.ok(home[1] > -0.75 && home[1] < 2, `${id}: ${i} would not stand on the ground, close up: ${home[1].toFixed(2)}`);
        }
        assert.equal(bowOf(homes[0], front, []), 0);
    }
});

test('close up nothing stands in the way of the dragon but something small before its toes', () => {
    for (const [id, { flight, things }] of Object.entries(WORLDS)) for (const thing of things) {
        const byFeet = thing.close && thing.height < 0.4 && thing.z > flight.front[2] && thing.z < flight.front[2] + 0.4;
        assert.ok(byFeet || Math.abs(thing.x) > 1.2, `${id}: ${thing.art} stands on the way`);
    }
});

test('the dragon shows its face when it comes and its back when it goes, and stands still at both ends', () => {
    for (const world of Object.values(WORLDS)) {
        const home = homesIn(world).at(-1), { front } = world.flight;
        assert.deepEqual([facingAt(home, front, INSIDE, true), facingAt(home, front, CLOSE, true)], ['right', 'right']);
        assert.deepEqual([facingAt([0, 0, -14], front, 1.6, true), facingAt([0, 0, -14], front, 1.6, false)], ['front', 'back']);
    }
});
