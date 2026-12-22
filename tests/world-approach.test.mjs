import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cameraBetween, cavernShot, overviewOn } from '../src/base/world/approach.js';
import { baseLayout } from '../src/base/layout.js';
import { SCENE } from '../src/data/base.js';

const layout = baseLayout(Array.from({ length: 12 }, (_, i) => ({ friend: { id: `f${i}` }, mood: 'happy' })));
const overview = { x: 300, y: 320, zoom: 1 };

test('close to a cavern it fills the picture from floor to ceiling', () => {
    for (const room of layout.rooms) {
        const shot = cavernShot(room, 480);
        assert.equal(shot.x, room.x + room.width / 2);
        assert.ok(shot.y < room.floor && shot.y > room.floor - SCENE.roomHeight);
        assert.ok(480 / shot.zoom <= SCENE.roomHeight + 1e-9);
    }
});

test('on the way the size never turns back and both ends are met exactly', () => {
    const shot = cavernShot(layout.rooms.at(-1), 640);
    assert.deepEqual(cameraBetween(overview, shot, 0), overview);
    assert.deepEqual(cameraBetween(overview, shot, 1), shot);
    let last = overview;
    for (let t = 0.05; t < 1; t += 0.05) {
        const now = cameraBetween(overview, shot, t);
        assert.ok(now.zoom > last.zoom && now.x > last.x && now.x < shot.x);
        last = now;
    }
    assert.deepEqual(cameraBetween(overview, { ...overview, x: 500 }, 0.5), { x: 400, y: 320, zoom: 1 });
});

test('back in the overview the camera stays inside the scene', () => {
    const sizes = { wide: 340, whole: layout.width };
    for (const room of layout.rooms) {
        const { x, y, zoom } = overviewOn(room, overview, sizes);
        assert.ok(x >= 170 && x <= layout.width - 170);
        assert.deepEqual({ y, zoom }, { y: 320, zoom: 1 });
    }
    assert.equal(overviewOn(layout.rooms[0], overview, { wide: 5000, whole: layout.width }), overview);
});
