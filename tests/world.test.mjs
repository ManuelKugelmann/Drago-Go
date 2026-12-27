import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { CLOSE, INSIDE, cameraOn, dragonOn, facingAt, toBed } from '../src/base/world/flight.js';
import { flightIn } from '../src/base/world/framing.js';
import { EGG_PLACE } from '../src/data/egg.js';
import { bowOf, brooding, dragonBody, homesIn, placesIn, restingAt, roomOnWay, standsIn, thingsIn } from '../src/base/world/room.js';
import { PAINTED, TALL, WIDE, depthIn, nestAway, reach } from '../src/base/world/spots.js';
import { THINGS } from '../src/base/things.js';
import { ROOMS } from '../src/data/base.js';
import { EXTENTS } from '../src/data/extents.js';
import { WORLDS } from '../src/data/worlds.js';
import { extentsOf } from '../src/dragons/extents.js';
import { camera, project, rayThrough } from '../src/scene3d/maths.js';
import { gapBetween } from '../src/space/gap.js';
import { posed } from '../src/space/solids.js';

const steps = (from, to) => Array.from({ length: 21 }, (_, i) => from + ((to - from) * i) / 20);
const WINDOWS = [360 / 780, 412 / 915, 360 / 640, 0.75, 1, 1.6, 16 / 9, 780 / 360];
const numbersOf = (deep) => JSON.parse(readFileSync(new URL(`../public/art/deep/${deep}.json`, import.meta.url)));
// a cavern with a painting for wide windows counts twice, once on each
const ALL = Object.entries({ ...WORLDS, 'nests, with the egg': brooding(WORLDS.nests, EGG_PLACE) }).flatMap(([id, world]) => [[id, ''], ...(world.picture.wide ? [[`${id}, wide`, '-wide']] : [])].map(([name, more]) => ({ id: name, world, numbers: numbersOf(world.picture.deep + more) }))).map((one) => ({ ...one, homes: homesIn(one.world, depthIn(one.numbers, one.world.picture)) }));

test('the camera comes in at the opening and the cavern opens to all sides, it stops where all of the cavern is in sight, and goes on to the dragon', () => {
    for (const { world } of ALL) for (const aspect of WINDOWS) {
        const flight = flightIn(world, aspect), { picture } = world;
        assert.deepEqual(cameraOn(flight, 0), flight.outside);
        assert.deepEqual(cameraOn(flight, INSIDE), flight.inside);
        assert.deepEqual(cameraOn(flight, CLOSE), flight.close);
        assert.deepEqual(flight.inside.eye, picture.eye);
        assert.ok(flight.close.eye[2] < picture.eye[2]);
        const wide = steps(0, INSIDE).map((at) => cameraOn(flight, at).fov); // never more than inside, where nothing beyond the painting is in sight
        assert.ok(wide.every((fov, i) => !i || fov >= wide[i - 1]) && wide[0] < 0.7 * wide.at(-1));
        let last = Infinity;
        for (const at of steps(0, CLOSE)) { const z = cameraOn(flight, at).eye[2]; assert.ok(z <= last); last = z; }
    }
});

test('neither at rest nor with the phone tilted all the way is it seen where the painted ground ends', () => {
    for (const { id, world } of ALL) for (const aspect of WINDOWS) {
        const { eye, horizon } = world.picture, flight = flightIn(world, aspect), edge = [0, 0, eye[2] - eye[1] / ((1 - horizon) * reach(world.picture))];
        const seen = (sway) => { const { fov, ...one } = cameraOn(flight, INSIDE, sway); return project(camera({ ...one, fovY: (fov * Math.PI) / 180, aspect }), edge).y; };
        assert.ok(seen([0, 0]) < -1.004, `${id} ${aspect.toFixed(2)}: at rest the ground ends at ${seen([0, 0]).toFixed(3)}`);
        for (const sway of [[0, -1], [1, -1], [-1, -0.5], [0, 1]]) assert.ok(seen(sway) <= seen([0, 0]) + 0.004, `${id} ${aspect.toFixed(2)} ${sway}: ${seen(sway).toFixed(3)}, at rest ${seen([0, 0]).toFixed(3)}`);
    }
});

test('every cavern has a world, a view of it for its opening, and every world the pictures it is made of', () => {
    for (const room of ROOMS.filter(({ passage }) => !passage)) assert.ok(WORLDS[room.view] && existsSync(new URL(`../public/art/base/view-${room.view}.webp`, import.meta.url)), room.id);
    for (const { id, world: { picture, things }, numbers } of ALL) {
        for (const file of [`${picture.art}.webp`, `deep/${picture.deep}.json`, ...things.map((thing) => `${thing.art}.webp`)]) assert.ok(existsSync(new URL(`../public/art/${file}`, import.meta.url)), `${id}: ${file}`);
        assert.ok(Math.abs(numbers.horizon - picture.horizon) < 0.002, `${id}: its depth has the horizon at ${numbers.horizon}`);
    }
});

test('in every window each dragon of a cavern is in sight from tail to snout', () => {
    const { long } = extentsOf(1, 'sit');
    for (const { id, world, homes } of ALL) for (const aspect of WINDOWS) {
        const { eye, target, fov } = flightIn(world, aspect).inside, view = camera({ eye, target, fovY: (fov * Math.PI) / 180, aspect });
        for (const [i, { at: [x, y, z], tall }] of homes.entries()) for (const side of [-1, 1]) for (const up of [0, tall]) {
            const seen = project(view, [x + (side * long * tall) / 2, y + up, z]);
            assert.ok(Math.abs(seen.x) < 1 && Math.abs(seen.y) < 0.96, `${id}, ${i} at ${aspect.toFixed(2)}: ${seen.x.toFixed(2)}, ${seen.y.toFixed(2)}`);
        }
    }
});

test('the things of a room stand on its ground, as large as they are, in sight in every window and out of the way of those who live there', () => {
    for (const { id, world, numbers, homes } of ALL.filter(({ world: { stands } }) => stands)) {
        const { horizon } = world.picture, stands = Object.entries(standsIn(world, depthIn(numbers, world.picture))), room = ROOMS.find(({ view, passage }) => WORLDS[view] === world && !passage);
        assert.deepEqual(stands.map(([thing]) => thing).sort(), [...room.things].sort(), id);
        for (const [thing, { at: [x, y, z], tall }] of stands) {
            if (world.stands[thing].y < horizon) { assert.ok(y > TALL, `${id}: ${thing} hangs over their heads`); continue; }
            const { hangs } = world.stands[thing], ledge = hangs || world.stands[thing].ledge; // it stands on a step behind those who live there, or hangs there
            assert.ok(hangs ? y > 0.35 && y < TALL : ledge ? y > 0.35 && y < 1 : Math.abs(y) < 0.35, `${id}: ${thing} at ${y.toFixed(2)}`);
            assert.ok(tall < 0.7 * TALL, `${id}: ${thing} is ${tall.toFixed(2)} high`);
            if (!ledge) for (const [i, home] of homes.entries()) assert.ok(home.at[2] < z, `${id}: ${thing} stands before ${i}`);
            const half = (tall * THINGS[thing].width) / THINGS[thing].height / 2;
            for (const aspect of WINDOWS) {
                const { eye, target, fov } = flightIn(world, aspect).inside, view = camera({ eye, target, fovY: (fov * Math.PI) / 180, aspect });
                for (const side of [-1, 1]) for (const up of [0, tall]) {
                    const seen = project(view, [x + side * half, y + up, z]);
                    assert.ok(Math.abs(seen.x) < 1 && Math.abs(seen.y) < 1, `${id}, ${thing} at ${aspect.toFixed(2)}: ${seen.x.toFixed(2)}, ${seen.y.toFixed(2)}`);
                }
            }
        }
    }
});

test('each has room for all who live there: no dragon stands in another one or in a thing', () => {
    for (const { id, world, homes } of ALL) {
        const bodies = homes.map((home) => restingAt(home)), things = thingsIn(world);
        for (const [i, body] of bodies.entries()) {
            for (const [k, other] of bodies.slice(i + 1).entries()) assert.ok(gapBetween(body, other) > 0, `${id}: ${i} and ${i + 1 + k}`);
            for (const [k, thing] of things.entries()) assert.ok(gapBetween(body, [thing]) > 0, `${id}: ${i} and ${world.things[k].art}`);
        }
    }
});

test('a dragon lies within its nest, behind the front rim, and is as large as the nest is painted', () => {
    const { long } = extentsOf(1, 'sit');
    for (const { id, world, numbers, homes } of ALL) for (const { at, tall, nest } of homes) {
        if (!nest) continue;
        const { eye, fov } = world.picture, wide = 2 * Math.tan((fov * Math.PI) / 360) * (eye[2] - at[2]) * (768 / 1344), depth = depthIn(numbers, world.picture);
        assert.ok(long * tall <= 2 * nest.half * (1 - 0.1) * wide * 1.02, `${id}: its tail hangs out`);
        const away = eye[2] - at[2], nearest = nestAway(depth, nest);
        assert.ok(away < nearest && away > nearest * 0.97, `${id}: the side of its nest cuts through it`);
        assert.ok(nearest <= depth(nest.x, nest.lip) && nearest > depth(nest.x, nest.lip) * 0.8, id);
    }
});

test('who stands has the ground under its feet, not the side of a rock', () => {
    // the paintings of the caverns with nests are not measured sharply enough at the end of their way
    for (const { id, world, numbers } of ALL.filter(({ world }) => world.homes.every(({ half }) => !half))) for (const { x, y, tall } of placesIn(world)) {
        const depth = depthIn(numbers, world.picture), ground = TALL / (tall * reach(world.picture));
        for (const aside of [-0.25, 0, 0.25]) assert.ok(depth(x + (aside * tall) / PAINTED, y) > ground * 0.92, `${id}: the one at ${x} floats`);
    }
});

test('nobody stands in the way of another one in the picture: whole or nearly so is each of them seen', () => {
    for (const { id, world, homes } of ALL) {
        const { eye, target, fov } = flightIn(world, 0.5).inside, view = camera({ eye, target, fovY: (fov * Math.PI) / 180, aspect: 0.5 });
        const seen = homes.map(({ at: [x, y, z], tall }) => { const foot = project(view, [x, y, z]), head = project(view, [x, y + tall, z]), high = head.y - foot.y; return { x: foot.x, y: foot.y, high, half: high * 0.8, far: -z }; });
        for (const [i, one] of seen.entries()) for (const [k, other] of seen.entries()) {
            if (k === i || other.far >= one.far) continue;
            const across = Math.min(one.x + one.half, other.x + other.half) - Math.max(one.x - one.half, other.x - other.half), up = other.y + other.high - one.y;
            assert.ok(across <= one.half * 0.8 || up <= one.high * 0.35, `${id}: ${k} hides ${i}`);
        }
    }
});

test('a dragon is longer than wide: turned to its way it passes between the others to the front, and stands free there', () => {
    for (const { id, world, homes } of ALL) {
        const { front } = world.flight;
        for (const [i, home] of homes.entries()) {
            const others = [...homes.filter((_, k) => k !== i).flatMap((other) => restingAt(other)), ...thingsIn(world)], bow = bowOf(home, front, others);
            assert.ok(roomOnWay(home, front, others, bow) > 0, `${id}: ${i} touches somebody, bow ${bow}`);
            assert.ok(gapBetween(restingAt(home), posed(dragonBody(), front)) > 0.3, `${id}: ${i} is too near to the one in front`);
        }
        if (homes.length) assert.equal(bowOf(homes[0], front, []), 0);
    }
});

test('it leaps out of its nest over the rim, is as tall as its place wants on both ends and never in the camera', () => {
    for (const { id, world, homes } of ALL) for (const home of homes) {
        const flight = flightIn(world, 0.5), { front } = flight, there = dragonOn(home, front, INSIDE), here = dragonOn(home, front, CLOSE);
        assert.deepEqual([there.at, there.tall, there.walking, there.within], [home.at, home.tall, false, Boolean(home.nest)]);
        assert.ok(here.at.every((value, i) => Math.abs(value - front[i]) < 1e-9) && here.tall === TALL && !here.walking && !here.within, id);
        for (const at of steps(INSIDE, CLOSE)) {
            const { at: spot, within } = dragonOn(home, front, at);
            assert.ok(cameraOn(flight, at).eye[2] - spot[2] > 2.4, `${id}: ${(cameraOn(flight, at).eye[2] - spot[2]).toFixed(1)}`);
            if (home.nest && !within && Math.hypot(spot[0] - home.at[0], spot[2] - home.at[2]) < 0.4) assert.ok(spot[1] > home.at[1], `${id}: it goes through the rim`);
        }
    }
});

test('close up nothing stands in the way of the dragon but something small before its toes', () => {
    for (const { id, world: { flight, things } } of ALL) for (const thing of things) {
        const byFeet = thing.close && thing.height < 0.4 && thing.z > flight.front[2] && thing.z < flight.front[2] + 0.4;
        assert.ok(byFeet || Math.abs(thing.x) > 1.2, `${id}: ${thing.art} stands on the way`);
    }
});

test('every cavern has plants of its own, and the far ones melt into the light of its painting', () => {
    const grown = ALL.filter(({ id, world }) => !id.endsWith('wide') && !world.brood && world.things.some((thing) => !thing.close)).map(({ id, world }) => ({ id, world, plants: world.things.filter((thing) => !thing.close).map((thing) => thing.art) }));
    assert.ok(grown.length >= 6);
    for (const [i, { id, world, plants }] of grown.entries()) {
        assert.equal(world.air?.length, 3, id);
        for (const plant of plants) assert.ok(EXTENTS[plant]?.grows, `${id}: nobody said how ${plant} stands in the ground`);
        for (const other of grown.slice(i + 1)) assert.ok(plants.filter((plant) => other.plants.includes(plant)).length <= 1, `${id} and ${other.id} look alike`);
    }
});

test('at home it looks towards the middle, before the child to the right, on its way where it goes', () => {
    const front = WORLDS.nests.flight.front, far = (x) => ({ at: [x, 0, -14], tall: TALL, nest: null });
    assert.deepEqual([facingAt(far(1), front, INSIDE, true), facingAt(far(-1), front, INSIDE, true), facingAt(far(1), front, CLOSE, true)], ['left', 'right', 'right']);
    assert.deepEqual([facingAt(far(0), front, 1.6, true), facingAt(far(0), front, 1.6, false)], ['front', 'back']);
});

test('to a dragon in bed the camera comes on the line on which the painter saw it, shows it as low as one that has come, and nothing beyond the painting', () => {
    for (const { id, world, numbers } of ALL) for (const aspect of WINDOWS.filter((shape) => id.endsWith('wide') === shape > WIDE)) {
        const flight = flightIn(world, aspect), seen = ({ eye, target, fov }) => camera({ eye, target, fovY: (fov * Math.PI) / 180, aspect }), low = (close, at) => project(seen(close), at).y;
        assert.ok(Math.abs(flight.seen - (reach(world.picture) / 2) * (numbers.columns / numbers.rows)) < 1e-3, id);
        for (const home of homesIn(world)) {
            const { close } = toBed(flight, home), painter = flight.inside.eye, far = Math.hypot(...painter.map((v, i) => v - home.at[i])), near = Math.hypot(...close.eye.map((v, i) => v - home.at[i]));
            close.eye.forEach((v, i) => assert.ok(Math.abs(v - (home.at[i] + ((painter[i] - home.at[i]) * near) / far)) < 1e-6, id));
            assert.ok(near <= far + 1e-9, id);
            assert.ok(Math.abs(low(close, home.at) - low(flight.close, flight.front)) < 0.02, `${id}: ${low(close, home.at)}, ${low(flight.close, flight.front)}`);
            assert.ok(Math.abs(project(seen(close), home.at).x) < 0.45, `${id} at ${aspect}: ${project(seen(close), home.at).x} aside`);
            for (const side of [-1, 1]) { const [x, , z] = rayThrough(seen(close), side, 0); assert.ok(Math.abs(x / z) < flight.seen * 1.03, `${id} at ${aspect}: ${x / z} beyond the edge at ${flight.seen}`); }
        }
    }
});
