import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOMS, ROOM_FOR_MOOD, SCENE, SIGNS } from '../src/data/base.js';
import { baseLayout, homeSize, kinOf, nearestPlace } from '../src/base/layout.js';

const residents = (...moods) => moods.map((mood, index) => ({ friend: { id: `d${index}` }, mood }));
const MOODS = ['sick', 'hungry', 'curious', 'happy'];

test('the rooms do not overlap on their level and every tappable thing has a sign', () => {
    for (const a of ROOMS) {
        for (const b of ROOMS) {
            if (a === b || a.level !== b.level) continue;
            assert.ok(a.x + a.width <= b.x || b.x + b.width <= a.x, `${a.id} and ${b.id} overlap`);
        }
        for (const slot of a.slots) assert.ok(slot > a.x + 30 && slot < a.x + a.width - 30, `${a.id}: a place is in the wall`);
        for (const thing of a.things) assert.ok(thing.x > a.x && thing.x < a.x + a.width, `${a.id}: ${thing.id} is in the wall`);
    }
    const things = new Set(ROOMS.flatMap((room) => room.things.map((thing) => thing.id)));
    for (const id of Object.keys(SIGNS)) assert.ok(things.has(id), `no ${id} in any room`);
    for (const mood of MOODS) assert.ok(ROOMS.some((room) => room.id === ROOM_FOR_MOOD[mood] && room.slots.length > 0), mood);
});

test('an empty home has all its rooms and nobody in them', () => {
    const layout = baseLayout([]);
    assert.equal(layout.rooms.length, ROOMS.length);
    assert.deepEqual(layout.places, []);
    assert.ok(layout.width >= 1000);
});

test('each dragon goes to the room for its mood', () => {
    const layout = baseLayout(residents(...MOODS));
    assert.deepEqual(layout.places.map((place) => place.room), ['nest', 'pantry', 'nook', 'play']);
    for (const place of layout.places) assert.ok(place.floor === SCENE.upperFloor || place.floor === SCENE.lowerFloor);
});

test('a full room sends the next dragon to a nest, and nobody shares a place', () => {
    const layout = baseLayout(residents('hungry', 'hungry', 'hungry', 'hungry'));
    assert.deepEqual(layout.places.map((place) => place.room), ['pantry', 'pantry', 'nest', 'nest']);
    assert.equal(new Set(layout.places.map((place) => `${place.x}/${place.floor}`)).size, 4);
});

test('dragons of one kind dig a cavern of their own with the second of them, and nobody moves in with another kind', () => {
    const friend = (id, category, since) => ({ friend: { id, category, since }, mood: 'happy' });
    assert.deepEqual(kinOf([{ category: 'fire', since: 1 }, { category: 'ice', since: 2 }]), []);
    const who = [friend('a', 'ice', 1), friend('b', 'fire', 2), friend('c', 'fire', 3), friend('d', 'ice', 9), friend('e', 'water', 4)];
    assert.deepEqual(kinOf(who.map((one) => one.friend)), ['fire', 'ice'], 'the one that was dug first stays first');
    const { rooms, places } = baseLayout(who);
    assert.deepEqual(places.map((place) => place.room), ['cave-ice', 'cave-fire', 'cave-fire', 'cave-ice', 'play']);
    assert.equal(new Set(rooms.map((room) => `${room.level}/${room.x}`)).size, rooms.length);
    const hungry = baseLayout([{ ...who[1], mood: 'hungry' }, ...who.slice(2)]);
    assert.equal(hungry.places[0].room, 'pantry', 'who needs something waits where it is looked after');
    const crowd = baseLayout(Array.from({ length: 40 }, (_, i) => friend(`f${i}`, i < 20 ? 'fire' : 'ice', i)));
    for (const place of crowd.places) assert.ok(place.room !== (Number(place.id.slice(1)) < 20 ? 'cave-ice' : 'cave-fire'), place.room);
});

test('one, fourteen and forty dragons all find a place; the home grows to the right', () => {
    for (const count of [1, 14, 40]) {
        const layout = baseLayout(residents(...Array.from({ length: count }, (_, index) => MOODS[index % 3 === 0 ? 3 : index % 4])));
        assert.equal(layout.places.length, count);
        assert.equal(new Set(layout.places.map((place) => place.id)).size, count);
        assert.equal(new Set(layout.places.map((place) => `${place.x}/${place.floor}`)).size, count, `${count}: two dragons on one place`);
        for (const place of layout.places) assert.ok(place.x < layout.width - SCENE.edge);
        for (const room of layout.rooms) assert.ok(room.x + room.width <= layout.width - SCENE.edge + 0.001);
    }
    assert.equal(baseLayout(residents('happy')).width, baseLayout([]).width);
    assert.ok(baseLayout(residents(...Array(14).fill('happy'))).width > baseLayout([]).width);
    assert.ok(baseLayout(residents(...Array(40).fill('sick'))).width > baseLayout(residents(...Array(14).fill('sick'))).width);
});

test('in a home with closed caverns everybody still finds a place, and rubble lies where nobody can go', () => {
    const closed = new Set(['play', 'nook', 'gate', 'sea']);
    for (const count of [0, 1, 14]) {
        const layout = baseLayout(residents(...Array.from({ length: count }, (_, index) => MOODS[index % 4])), closed);
        assert.equal(layout.places.length, count);
        assert.equal(new Set(layout.places.map((place) => `${place.x}/${place.floor}`)).size, count);
        for (const place of layout.places) assert.ok(!closed.has(place.room), `a dragon stands in the closed ${place.room}`);
        for (const room of layout.rooms) {
            assert.equal(room.closed, closed.has(room.id));
            if (room.closed) assert.deepEqual(room.things.map((thing) => thing.id), ['rubble']);
        }
        assert.equal(layout.rooms.filter((room) => room.closed).length, 4);
    }
    assert.equal(baseLayout([], closed).width, baseLayout([]).width, 'opening a cavern must not move the others');
});

test('a berry dropped near a dragon finds it, one dropped far away finds nobody', () => {
    const { places } = baseLayout(residents('hungry', 'happy'));
    const [hungry, happy] = places;
    const height = () => 100;
    assert.equal(nearestPlace(places, hungry.x + 20, hungry.floor - 60, 70, height).id, 'd0');
    assert.equal(nearestPlace(places, happy.x - 10, happy.floor - 30, 70, height).id, 'd1');
    assert.equal(nearestPlace(places, hungry.x + 200, hungry.floor - 60, 70, height), null);
    assert.equal(nearestPlace([], 0, 0, 70), null);
});

test('the home fills its screen: on a large one the ledge is only as high as its hint, on a phone the caverns fit the width', () => {
    for (const [width, height] of [[320, 568], [360, 640], [360, 780], [412, 915], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
        const { unit, front } = homeSize(width, height);
        assert.ok(Math.abs(unit * SCENE.height + front - height) < 0.01, `${width}x${height}: a gap or an overlap`);
        assert.ok(front >= 84 && front <= 216, `${width}x${height}: ledge ${front}`);
        if (width >= 768) assert.equal(front, 84);
        else assert.ok(front === 216 || unit * 400 <= width, `${width}x${height}: the caverns grew wider than the screen`);
    }
    assert.ok(homeSize(800, 300).unit >= 0.4); // a phone on its side
});
