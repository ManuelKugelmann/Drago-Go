import test from 'node:test';
import assert from 'node:assert/strict';
import { baseLayout } from '../src/base/layout.js';
import { AWAY_AT_ONCE, nextWalk, stillAway, walkSeconds } from '../src/base/wander.js';
import { seeded } from './seeded.mjs';

const residents = (...moods) => moods.map((mood, index) => ({ friend: { id: `d${index}` }, mood }));

test('a walk leads to a free place in another open cavern on the same floor, and later home', () => {
    const random = seeded(4);
    const homes = [
        [new Set(), residents('hungry', 'sick', 'happy', 'curious', 'happy', 'hungry', 'sick')],
        [new Set(['play', 'nook', 'gate', 'sea']), residents('curious', 'sick', 'happy')], // a new home: pantry and nests only
    ];
    for (const [closed, who] of homes) {
        const layout = baseLayout(who, closed);
        const away = new Map();
        let trips = 0, returns = 0;
        for (let i = 0; i < 400; i++) {
            const walk = nextWalk(layout, away, new Set(['d1']), random);
            if (!walk) continue;
            const place = layout.places.find((one) => one.id === walk.id);
            assert.notEqual(walk.id, 'd1', 'a dragon that stays does not walk');
            if (walk.home) {
                assert.ok(away.has(walk.id));
                assert.deepEqual([walk.x, walk.room, walk.floor], [place.x, place.room, place.floor]);
                away.delete(walk.id);
                returns += 1;
            } else {
                const room = layout.rooms.find((one) => one.id === walk.room);
                assert.ok(!room.closed && room.floor === place.floor && room.id !== place.room);
                assert.ok(room.slots.includes(walk.x));
                assert.ok(![...away.values()].some((one) => one.x === walk.x && one.floor === walk.floor), 'somebody stands there');
                assert.ok(!layout.places.some((one) => one.x === walk.x), 'somebody will come back there');
                away.set(walk.id, walk);
                assert.deepEqual([...stillAway(layout, away).keys()], [...away.keys()], 'nothing changed, so everybody stays where they went');
                trips += 1;
            }
            assert.ok(away.size <= AWAY_AT_ONCE);
            const spots = layout.places.map((one) => `${away.get(one.id)?.x ?? one.x}/${one.floor}`);
            assert.equal(new Set(spots).size, layout.places.length, 'two dragons on one place');
        }
        assert.ok(trips > 50 && returns > 50, `${trips} trips, ${returns} returns`);
    }
});

test('nobody walks when nobody is there, everybody stays, or no place is free', () => {
    const random = seeded(1);
    assert.equal(nextWalk(baseLayout([]), new Map(), new Set(), random), null);
    const layout = baseLayout(residents('happy', 'hungry'));
    assert.equal(nextWalk(layout, new Map(), new Set(['d0', 'd1']), random), null);
    const crowded = baseLayout(residents('hungry', 'sick', 'happy', 'curious', 'happy', 'hungry', 'sick'), new Set(['play', 'nook', 'gate', 'sea']));
    assert.equal(nextWalk(crowded, new Map(), new Set(), random), null, 'every place on every floor is taken');
    const full = baseLayout(residents(...Array.from({ length: 40 }, () => 'happy')));
    const free = full.rooms.flatMap((room) => room.slots).length - full.places.length;
    if (free === 0) assert.equal(nextWalk(full, new Map(), new Set(), random), null);
});

test('a walk takes as long as it is far, but never just a blink', () => {
    assert.equal(walkSeconds(100, 100), 0.8);
    assert.equal(walkSeconds(100, 800), 10);
    assert.equal(walkSeconds(800, 100), 10);
});

test('a walk never leads through a closed cavern', () => {
    const random = seeded(9);
    // the play room is closed and lies between the nook and nothing else; an extra cavern lies beyond the closed sea tunnel
    const layout = baseLayout(residents(...Array.from({ length: 9 }, () => 'curious')), new Set(['play', 'gate', 'sea']));
    const row = (floor) => layout.rooms.filter((room) => room.floor === floor).sort((a, b) => a.x - b.x);
    for (let i = 0; i < 300; i++) {
        const walk = nextWalk(layout, new Map(), new Set(), random);
        if (!walk) continue;
        const place = layout.places.find((one) => one.id === walk.id);
        const rooms = row(place.floor), a = rooms.findIndex((room) => room.id === place.room), b = rooms.findIndex((room) => room.id === walk.room);
        for (let at = Math.min(a, b); at <= Math.max(a, b); at++) assert.ok(!rooms[at].closed, `${place.room} -> ${walk.room} passes ${rooms[at].id}`);
    }
});

test('when the home changes, a walker whose spot or own place is gone is home again', () => {
    const who = residents('happy', 'curious', 'happy');
    const layout = baseLayout(who);
    const walker = layout.places.find((place) => place.room === 'play');
    const nook = layout.rooms.find((room) => room.id === 'nook');
    const spot = nook.slots.find((x) => !layout.places.some((place) => place.x === x));
    const away = new Map([[walker.id, { id: walker.id, x: spot, floor: nook.floor, room: 'nook', from: `${walker.room}/${walker.x}` }]]);
    assert.equal(stillAway(layout, away).size, 1);
    // another dragon turns curious and is given the spot the walker stands on
    const crowded = baseLayout(who.map((one) => (one.friend.id === walker.id ? one : { ...one, mood: 'curious' })));
    assert.ok(crowded.places.some((place) => place.x === spot && place.floor === nook.floor));
    assert.equal(stillAway(crowded, away).size, 0);
    // the walker itself gets hungry and belongs in the pantry now
    assert.equal(stillAway(baseLayout(who.map((one) => (one.friend.id === walker.id ? { ...one, mood: 'hungry' } : one))), away).size, 0);
    // the cavern it went to is not there (any more)
    assert.equal(stillAway(baseLayout(who, new Set(['nook'])), away).size, 0);
    // the dragon moved out
    assert.equal(stillAway(baseLayout(who.filter((one) => one.friend.id !== walker.id)), away).size, 0);
});
