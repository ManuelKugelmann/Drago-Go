import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { DISCOVERIES, ROOMS, ROOM_FOR_MOOD, SIGNS } from '../src/data/base.js';
import { ENTRANCES } from '../src/data/entrances.js';
import { ROCKS } from '../src/data/rock.js';
import { homeLayout, kinOf, roomsIn } from '../src/base/layout.js';
import { cameraBetween, doorAt, doorPicture, holeOf, nearShot, rockOn, transformOf, wholeRock } from '../src/base/rock.js';

const MOODS = ['hungry', 'happy', 'curious', 'sick'], KINDS = ['fire', 'ice', 'water', 'forest', 'desert', 'mountain', 'sky'];
const dragons = (count, kindOf = (i) => KINDS[i % KINDS.length], moodOf = (i) => MOODS[i % MOODS.length]) => Array.from({ length: count }, (_, i) => ({ friend: { id: `d${i}`, category: kindOf(i), since: 1000 + i }, mood: moodOf(i) }));
const where = (rooms) => Object.fromEntries(rooms.flatMap((room) => room.friends.map((id) => [id, room.id])));

test('every cavern has its place in the rock, a painted opening and a view behind it', () => {
    const ids = ROOMS.map((room) => room.id).sort();
    for (const [shape, rock] of Object.entries(ROCKS)) assert.deepEqual(Object.keys(rock.sites).sort(), ids, shape);
    for (const room of ROOMS) {
        assert.ok(ENTRANCES[room.door ?? room.id], room.id);
        for (const file of [doorPicture(room), `base/view-${room.view}`]) assert.ok(existsSync(new URL(`../public/art/${file}.webp`, import.meta.url)), file);
        for (const thing of room.things) assert.ok(SIGNS[thing], thing);
        const { hole, box, ground } = holeOf(room);
        assert.ok(hole.length > 8 && box.width > 0.4 && box.height > 0.4 && ground > 0.8 && ground < 1, room.id);
    }
    for (const one of DISCOVERIES) assert.ok(ids.includes(one.room), one.id);
});

const WINDOWS = [[360, 780], [360, 640], [320, 560], [412, 915], [780, 360], [667, 375], [640, 330], [768, 1024], [1024, 768], [1280, 800], [1920, 1080], [600, 600]];
test('in every window the whole rock is on one screen: each opening large enough for a finger, none over another', () => {
    for (const [width, height] of WINDOWS) {
        const { doors, front, top } = rockOn(width, height), all = Object.entries(doors);
        for (const [id, box] of all) {
            const name = `${id} at ${width}x${height}`;
            assert.ok(box.width >= 48 && box.height >= 48, `${name}: ${Math.round(box.width)}x${Math.round(box.height)}`);
            assert.ok(box.x >= -4 && box.x + box.width <= width + 4 && box.y >= top - 8 && box.y + box.height <= height - front + 14, `${name}: ${Object.values(box).map(Math.round)}`);
        }
        const inner = ({ x, y, width: w, height: h }) => ({ left: x + w * 0.05, right: x + w * 0.95, top: y + h * 0.06, bottom: y + h * 0.96 }); // leaves may touch
        for (const [i, [id, box]] of all.entries()) for (const [other, next] of all.slice(i + 1)) {
            const a = inner(box), b = inner(next);
            assert.ok(a.left >= b.right || b.left >= a.right || a.top >= b.bottom || b.top >= a.bottom, `${id} and ${other} at ${width}x${height}`);
        }
    }
});

test('a finger finds the opening it is on, or the nearest one within reach', () => {
    const { doors } = rockOn(360, 780), { x, y, width, height } = doors.pantry;
    assert.equal(doorAt(doors, x + width / 2, y + height / 2), 'pantry');
    assert.equal(doorAt(doors, 180, 5), null);
    assert.equal(doorAt(doors, x + width / 2, y - 200, 10_000) !== null, true);
});

test('close to an opening its hole fills the window, and the way there never turns back', () => {
    for (const [width, height] of WINDOWS) {
        const { doors } = rockOn(width, height);
        for (const room of ROOMS) {
            const from = wholeRock(width, height), to = nearShot(room, doors[room.id], width, height);
            assert.ok(to.zoom > 1.5 && to.zoom <= 5, `${room.id} ${to.zoom}`);
            assert.deepEqual(cameraBetween(from, to, 0), from);
            assert.deepEqual(cameraBetween(from, to, 1), to);
            let last = 0;
            for (let t = 0; t <= 1; t += 0.1) { const { zoom } = cameraBetween(from, to, t); assert.ok(zoom >= last); last = zoom; }
        }
        assert.equal(transformOf(wholeRock(width, height), width, height), 'translate3d(0px, 0px, 0) scale(1)');
    }
});

test('each dragon is where it is looked after for how it feels', () => {
    const rooms = homeLayout(dragons(4, () => 'sky')), at = where(rooms);
    for (const [i, mood] of MOODS.entries()) assert.equal(at[`d${i}`], ROOM_FOR_MOOD[mood]);
});

test('dragons of one kind dig a cavern of their own with the second of them; the happy ones live there and nobody of another kind', () => {
    const two = [...dragons(1, () => 'fire', () => 'happy'), { friend: { id: 'b', category: 'fire', since: 9 }, mood: 'happy' }, { friend: { id: 'c', category: 'ice', since: 1 }, mood: 'happy' }];
    const rooms = homeLayout(two), state = (id) => rooms.find((room) => room.id === id).state;
    assert.deepEqual([state('cave-fire'), state('cave-ice')], ['open', 'rock']);
    assert.deepEqual(where(rooms), { b: 'cave-fire', d0: 'cave-fire', c: 'play' });
    assert.deepEqual(kinOf(two.map((one) => one.friend)), ['fire']);
});

test('one, fourteen and forty dragons all find a place, also while most caverns are closed', () => {
    const shut = new Set(DISCOVERIES.map((one) => one.room));
    for (const closed of [new Set(), shut]) for (const count of [0, 1, 14, 40]) for (const kindOf of [undefined, () => 'sky']) {
        const rooms = homeLayout(dragons(count, kindOf), closed), living = rooms.flatMap((room) => room.friends);
        assert.equal(living.length, count);
        assert.equal(new Set(living).size, count);
        for (const room of rooms) {
            assert.ok(room.state === 'open' || !room.friends.length, room.id);
            assert.ok(!room.passage || !room.friends.length, room.id);
            if (room.view !== 'nests') assert.ok(room.friends.length <= roomsIn(room), room.id);
            if (closed.has(room.id)) assert.equal(room.state, 'work');
        }
    }
});

test('who is visited stays where it is, however it feels meanwhile, and keeps its place', () => {
    const before = homeLayout(dragons(8, () => 'sky')), hungry = before.find((room) => room.id === 'pantry').friends;
    const fed = dragons(8, () => 'sky', () => 'happy'), after = homeLayout(fed, new Set(), new Map(hungry.map((id) => [id, 'pantry'])));
    assert.deepEqual(after.find((room) => room.id === 'pantry').friends, hungry);
    assert.deepEqual(homeLayout([...fed].reverse()).map((room) => room.friends), homeLayout(fed).map((room) => room.friends));
});
