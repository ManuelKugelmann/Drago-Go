import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { CLOSE, INSIDE, cameraOn, dragonOn, facingAt, lookedDown, toBed, wayOn } from '../src/base/world/flight.js';
import { flightIn } from '../src/base/world/framing.js';
import { EGG_PLACE } from '../src/data/egg.js';
import { bowOf, brooding, dragonBody, homesIn, placesIn, restingAt, roomOnWay, standsIn, thingsIn } from '../src/base/world/room.js';
import { PAINTED, PAINTED_WIDE, TALL, depthIn, nestAway, reach } from '../src/base/world/spots.js';
import { atRest, cropped } from '../src/scene3d/crop.js';
import { goesOn, leaning, spanOf } from '../src/base/world/looking.js';
import { shiftOf } from '../src/kit/pan.js';
import { gripped, within } from '../src/kit/pan.js';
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
const ALL = Object.entries({ ...WORLDS, 'nests, with the egg': brooding(WORLDS.nests, EGG_PLACE) }).map(([id, world]) => ({ id, world, numbers: numbersOf(`${world.picture.deep}-wide`) })).map((one) => ({ ...one, homes: homesIn(one.world, depthIn(one.numbers, one.world.picture)) }));

test('a dragon that has come is seen from as high as the camera is, one in its place as in its picture', () => {
    const feet = [0, 0, -3.9], eye = [0, 2.1, 1.2], real = Math.atan2(2.1, 5.1);
    assert.equal(lookedDown(eye, feet, INSIDE, 0.16), 0.16);
    assert.ok(Math.abs(lookedDown(eye, feet, CLOSE, 0.16) - real) < 1e-9);
    const half = lookedDown(eye, feet, (INSIDE + CLOSE) / 2, 0.16);
    assert.ok(half > 0.16 && half < real);
});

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
        for (const file of [`${picture.art}.webp`, `deep/${picture.deep}-wide.json`, ...things.map((thing) => `${thing.art}.webp`)]) assert.ok(existsSync(new URL(`../public/art/${file}`, import.meta.url)), `${id}: ${file}`);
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
        const { horizon } = world.picture, stands = Object.entries(standsIn(world, depthIn(numbers, world.picture))).filter(([thing]) => thing !== 'tunnel'), room = ROOMS.find(({ view, passage }) => !passage && WORLDS[view].picture === world.picture);
        assert.deepEqual(stands.map(([thing]) => thing).sort(), [...room.things, ...(room.toys ?? []).map((game) => `toy-${game}`), ...(room.nature ? [`nature-${room.nature}`] : [])].sort(), id);
        for (const [thing, { at: [x, y, z], tall }] of stands) {
            if (world.stands[thing].y < horizon) { assert.ok(y > TALL, `${id}: ${thing} hangs over their heads`); continue; }
            const { hangs } = world.stands[thing], ledge = hangs || world.stands[thing].ledge; // it stands on a step behind those who live there, or hangs there
            assert.ok(hangs ? y > 0.35 && y < (world.stands[thing].aside ? 2.3 : TALL) : ledge ? y > 0.3 && y < (world.stands[thing].aside ? 2 : 1) : Math.abs(y) < 0.35, `${id}: ${thing} at ${y.toFixed(2)}`);
            assert.ok(tall < 0.7 * TALL, `${id}: ${thing} is ${tall.toFixed(2)} high`);
            if (!ledge && !world.stands[thing].aside) for (const [i, home] of homes.entries()) assert.ok(home.at[2] < z, `${id}: ${thing} stands before ${i}`);
            const half = (tall * (THINGS[thing] ?? THINGS.toy).width) / (THINGS[thing] ?? THINGS.toy).height / 2;
            for (const aspect of WINDOWS) {
                const { eye, target, fov } = flightIn(world, aspect).inside, view = camera({ eye, target, fovY: (fov * Math.PI) / 180, aspect });
                const { size: [wide], middle: [middle] } = spanOf(flightIn(world, aspect), aspect * 100, 100, world.ends), most = world.stands[thing].aside ? wide / 2 / middle : 1; // what stands aside is in sight when one looks there
                for (const side of [-1, 1]) for (const up of [0, tall]) {
                    const seen = project(view, [x + side * half, y + up, z]);
                    assert.ok(Math.abs(seen.x) < most && Math.abs(seen.y) < 1, `${id}, ${thing} at ${aspect.toFixed(2)}: ${seen.x.toFixed(2)}, ${seen.y.toFixed(2)}`);
                }
            }
        }
    }
});

test('where more dragons sleep than there are nests, the way further back is a gate behind all of them, high enough for a grown one, in sight in every window', () => {
    for (const { id, world, numbers, homes } of ALL.filter(({ id }) => id.startsWith('nests'))) {
        const { at: [x, y, z], tall } = standsIn(world, depthIn(numbers, world.picture)).tunnel, half = tall * 0.4;
        assert.ok(homes.every((home) => home.at[2] > z) && tall > TALL && Math.abs(y) < 0.8, `${id}: ${z.toFixed(1)}, ${y.toFixed(2)}, ${tall.toFixed(2)} high`);
        for (const aspect of WINDOWS) {
            const { eye, target, fov } = flightIn(world, aspect).inside, view = camera({ eye, target, fovY: (fov * Math.PI) / 180, aspect });
            for (const side of [-1, 1]) for (const up of [0, tall]) { const seen = project(view, [x + side * half, y + up, z]); assert.ok(Math.abs(seen.x) < 1 && Math.abs(seen.y) < 1, `${id} at ${aspect.toFixed(2)}`); }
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
        assert.ok(byFeet || Math.abs(thing.x) > 1.2 || thing.y > 2 * TALL, `${id}: ${thing.art} stands on the way`);
    }
});

test('every cavern has plants of its own, and the far ones melt into the light of its painting', () => {
    const grown = ALL.map(({ id, world }) => ({ id, world, plants: world.things.filter((thing) => !thing.close && !thing.art.startsWith('things/')).map((thing) => thing.art) })).filter(({ world, plants }) => !world.brood && plants.length);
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
    assert.deepEqual([wayOn(far(1), front, INSIDE, true), wayOn(far(1), front, CLOSE, false)], [null, null]); // at rest it goes nowhere
    const comes = wayOn(far(1), front, 1.6, true), leaves = wayOn(far(1), front, 1.6, false);
    assert.ok(comes.x < 0 && comes.z > 0 && leaves.x > 0 && leaves.z < 0);
    const near = { at: [2, 0, front[2] + 1], tall: 1 };
    assert.ok(wayOn(near, front, 1.6, true).z > 0); // from behind the front, too, it shows the child its face
});

test('a cavern that is another one inside than seen from outside has the same rock, and its dragons and things the same places', () => {
    const inside = ROOMS.filter((room) => room.inside);
    assert.equal(new Set(inside.map((room) => room.inside)).size, inside.length); // no two look alike
    for (const { id, view, inside: within } of inside) for (const part of ['picture', 'flight', 'homes', 'stands']) assert.equal(WORLDS[within]?.[part], WORLDS[view][part], `${id}: ${part}`);
});

test('to a dragon in bed the camera comes on the line on which the painter saw it, shows it as low as one that has come, and nothing beyond the painting', () => {
    for (const { id, world, numbers } of ALL) for (const aspect of WINDOWS) {
        const flight = flightIn(world, aspect), seen = ({ eye, target, fov }) => camera({ eye, target, fovY: (fov * Math.PI) / 180, aspect }), low = (close, at) => project(seen(close), at).y;
        const { left, right } = numbers.wings ?? {}, more = left ? 2 * Math.min(-left.from, right.to - 1) : 0; // with wings it goes on as far as both reach
        assert.ok(Math.abs(flight.seen - (reach(world.picture) / 2) * (numbers.columns / numbers.rows) * (1 + more)) < 3e-3, id);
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

test('a cavern larger than the window: the look moves over all of its painting and never beyond it', () => {
    for (const { id, world } of ALL) for (const aspect of WINDOWS) {
        const height = 700, width = height * aspect, flight = flightIn(world, aspect), span = spanOf(flight, width, height, world.ends), { eye, target, fov } = flight.inside;
        const rest = camera({ eye, target, fovY: (fov * Math.PI) / 180, aspect }), whole = cropped(rest, atRest(span), width, height);
        whole.matrix.forEach((value, i) => assert.ok(Math.abs(value - rest.matrix[i]) < 1e-5));
        if (aspect <= 1) assert.ok(goesOn(span), `${id} at ${aspect.toFixed(2)}`);
        for (const zoom of [1, 1.8, 9]) for (const far of [-1e5, 1e5]) {
            const look = within(span, { x: far, y: far, zoom }, width, height);
            assert.ok(look.zoom <= 1.8);
            for (const [px, py] of [[0, 0], [width, 0], [0, height], [width, height]]) {
                const at = [((px - width / 2) / look.zoom + look.x) / (width / 2) - 1, 1 - ((py - height / 2) / look.zoom + look.y) / (height / 2)], [x, , z] = rayThrough(rest, ...at);
                assert.ok(Math.abs(at[1]) < 1 + 1e-9);
                if (aspect < PAINTED_WIDE * 0.9) assert.ok(Math.abs(x / z) < flight.seen, `${id} at ${aspect.toFixed(2)}: ${x / z} beyond the edge at ${flight.seen}`);
            }
        }
    }
});

test('what the finger holds stays under it, in the scene as on the page, and the eye goes a little aside with the look', () => {
    const world = WORLDS.pantry, [width, height] = [390, 780], flight = flightIn(world, width / height), span = spanOf(flight, width, height), { eye, target, fov } = flight.inside;
    const rest = camera({ eye, target, fovY: (fov * Math.PI) / 180, aspect: width / height }), px = ({ x, y }) => [((x + 1) / 2) * width, ((1 - y) / 2) * height], point = [1.1, 0.4, -4];
    const before = px(project(rest, point)), look = gripped(span, atRest(span), before, [before[0] - 60, before[1]], 1.4, width, height), after = px(project(cropped(rest, look, width, height), point));
    assert.ok(Math.abs(after[0] - (before[0] - 60)) < 0.01 && look.zoom === 1.4);
    const [, tx, ty, zoom] = shiftOf(look, width, height).match(/translate\((.+)px, (.+)px\) scale\((.+)\)/).map(Number);
    assert.ok(Math.abs(tx + zoom * before[0] - after[0]) < 0.01 && Math.abs(ty + zoom * before[1] - after[1]) < 0.01);
    assert.equal(leaning(span, null, 0.3), 0.3);
    assert.ok(leaning(span, { ...look, x: 1e4 }, 0) > 0.3 && leaning(span, { ...look, x: 1e4 }, 0.9) === 1 && leaning(span, { ...look, x: -1e4 }, 0) < -0.3);
});
