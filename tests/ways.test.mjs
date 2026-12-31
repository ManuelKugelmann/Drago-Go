import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { WAY_PAINTINGS, WAYS } from '../src/data/ways.js';
import { alongWay, paintingIn, placeIn } from '../src/station/ways-place.js';

const WINDOWS = [[246, 437], [320, 568], [360, 640], [390, 780], [412, 915], [768, 1024], [568, 320], [844, 390], [1024, 768], [1280, 800], [1920, 1000]];
const art = (name) => new URL(`../public/art/deep/${name}`, import.meta.url);

test('both paintings are there with their distances, and as large as the data says', () => {
    for (const { art: name, wide, high } of Object.values(WAY_PAINTINGS)) {
        assert.ok(existsSync(art(`${name}-behind.webp`)), name);
        const { columns, rows } = JSON.parse(readFileSync(art(`${name}.json`), 'utf8'));
        assert.ok(Math.abs(columns / rows - wide / high) < 0.02, name);
    }
});

test('in every window all three places can be tapped, none lies on the other or under the signs, and the dragon stands in sight', () => {
    for (const [width, height] of WINDOWS) {
        const painting = WAY_PAINTINGS[width > height ? 'wide' : 'tall'], view = paintingIn(painting, painting.wide / painting.high, width, height), where = `${width}x${height}`;
        const boxes = Object.entries(painting.places).map(([id, place]) => ({ id, ...placeIn(view, place, width, height) }));
        assert.ok(view.box.left <= 0 && view.box.top <= 0 && view.box.left + view.box.width >= width && view.box.top + view.box.height >= height, `${where}: the painting fills it`);
        for (const { id, left, top, width: wide, height: high } of boxes) {
            assert.ok(WAYS[id].name && wide >= 48 && high >= 48 && left >= 0 && left + wide <= width && top >= 56 && top + high <= height, `${where}: ${id} ${[left, top, wide, high].map(Math.round)}`);
        }
        for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) {
            const over = Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left), down = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top);
            assert.ok(over <= 0 || down <= 0 || over * down < 0.2 * Math.min(a.width * a.height, b.width * b.height), `${where}: ${a.id} and ${b.id}`);
        }
        const feet = view.at(painting.stand), tall = view.tall(painting.stand[1]);
        assert.ok(feet.x > 30 && feet.x < width - 30 && feet.y < height - 4 && tall > 48 && feet.y - tall > height * 0.4, `${where}: the dragon ${[feet.x, feet.y, tall].map(Math.round)}`);
    }
});

test('the sun hangs in sight, over the houses', () => {
    for (const [width, height] of WINDOWS.filter(([, high]) => high >= 400)) { // in lower ones only its light is seen
        const painting = WAY_PAINTINGS[width > height ? 'wide' : 'tall'], view = paintingIn(painting, painting.wide / painting.high, width, height), { x, y } = view.at(painting.sun.at);
        assert.ok(x > 0 && x < width && y > 24 && y < view.at([0, painting.horizon]).y, `${width}x${height}`);
    }
});

test('the dragon walks from where it stands to the place, and is smaller there', () => {
    for (const painting of Object.values(WAY_PAINTINGS)) for (const { way } of Object.values(painting.places)) {
        const spots = [painting.stand, ...way], view = paintingIn(painting, painting.wide / painting.high, 390, 780);
        assert.deepEqual([alongWay(spots, 0), alongWay(spots, 1)], [spots[0], spots.at(-1)]);
        let last = alongWay(spots, 0);
        for (let share = 0.02; share <= 1; share += 0.02) { const now = alongWay(spots, share); assert.ok(Math.hypot(now[0] - last[0], now[1] - last[1]) < 0.05 && now[1] <= last[1] + 1e-9); last = now; }
        assert.ok(view.tall(last[1]) < view.tall(painting.stand[1]) * 0.8 && view.tall(last[1]) > 6);
    }
});
