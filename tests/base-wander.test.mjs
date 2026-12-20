import test from 'node:test';
import assert from 'node:assert/strict';
import { baseLayout } from '../src/base/layout.js';
import { AWAY_AT_ONCE, nextWalk, standing, walkSeconds } from '../src/base/wander.js';
import { seeded } from './seeded.mjs';

const residents = (...moods) => moods.map((mood, index) => ({ friend: { id: `d${index}` }, mood }));

test('a walk leads to a free place in another open cavern on the same floor, and later home', () => {
    const random = seeded(4);
    const homes = [
        [new Set(), residents('hungry', 'sick', 'happy', 'curious', 'happy', 'hungry', 'sick')],
        [new Set(['play', 'nook', 'gate', 'sea']), residents('hungry', 'sick', 'happy')], // a new home: pantry and nests only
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
                assert.deepEqual([walk.x, walk.room], [place.x, place.room]);
                away.delete(walk.id);
                returns += 1;
            } else {
                const room = layout.rooms.find((one) => one.id === walk.room);
                assert.ok(!room.closed && room.floor === place.floor && room.id !== place.room);
                assert.ok(room.slots.includes(walk.x));
                assert.ok(!standing(layout, away).some((one) => one.x === walk.x), 'somebody stands there');
                assert.ok(!layout.places.some((one) => one.x === walk.x), 'somebody will come back there');
                away.set(walk.id, { x: walk.x, room: walk.room });
                trips += 1;
            }
            assert.ok(away.size <= AWAY_AT_ONCE);
            assert.equal(new Set(standing(layout, away).map((one) => `${one.x}/${one.floor}`)).size, layout.places.length, 'two dragons on one place');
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
