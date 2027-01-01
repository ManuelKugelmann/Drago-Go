// A painted place in another season (src/scene3d/season.js): what grows turns, everything else stays as it was painted, and nothing gets lighter or darker.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PLACES } from '../src/data/meetings.js';
import { inSnow, pastBloom } from '../src/encounter/room.js';
import { SUMMER } from '../src/map/three/seasons.js';
import { TURNING, inSeason, turning } from '../src/scene3d/season.js';

const SEASONS = { spring: [1, 0, 0, 0], autumn: [0, 1, 0, 0], winter: [0, 0, 1, 1] };
// colours out of the paintings, 0 .. 1
const TREE = [0.49, 0.57, 0.27], MEADOW = [0.58, 0.67, 0.35], STAYS = { sky: [0.55, 0.78, 0.93], cloud: [0.95, 0.95, 0.93], water: [0.44, 0.6, 0.6], trunk: [0.36, 0.25, 0.18], stone: [0.55, 0.58, 0.6], roof: [0.79, 0.36, 0.29], corn: [0.85, 0.66, 0.32], berry: [0.6, 0.1, 0.1] };
const light = ([red, green, blue]) => 0.3 * red + 0.59 * green + 0.11 * blue, apart = (one, other) => Math.max(...one.map((part, i) => Math.abs(part - other[i])));

test('in summer, and where there are no seasons, every colour stays as it is', () => {
    for (const color of [TREE, MEADOW, ...Object.values(STAYS)]) for (const grass of [0, 1]) assert.deepEqual(inSeason(color, grass, SUMMER), color);
});

test('sky, water, wood, stone, roofs, corn and berries never turn', () => {
    for (const [name, color] of Object.entries(STAYS)) for (const [season, mix] of Object.entries(SEASONS)) for (const grass of [0, 1]) assert.ok(apart(inSeason(color, grass, mix), color) < 0.03, `${name} in ${season}`);
});

test('leaves turn to gold in autumn, more than the meadow does, and lose their green in winter', () => {
    const [red, green, blue] = inSeason(TREE, 0, SEASONS.autumn);
    assert.ok(red > green && green > blue * 2);
    assert.ok(apart(inSeason(TREE, 0, SEASONS.autumn), TREE) > apart(inSeason(MEADOW, 1, SEASONS.autumn), MEADOW));
    for (const [color, grass] of [[TREE, 0], [MEADOW, 1]]) { const now = inSeason(color, grass, SEASONS.winter); assert.ok(now[0] > now[1] && now[1] > now[2]); }
});

test('it stays as light as it was painted', () => {
    for (const mix of Object.values(SEASONS)) for (const [color, grass] of [[TREE, 0], [MEADOW, 1], [MEADOW, 0]]) assert.ok(Math.abs(light(inSeason(color, grass, mix)) - light(color)) < 0.005);
});

test('one season goes over into the next without a jump', () => {
    let last = inSeason(TREE, 0, SEASONS.autumn);
    for (let share = 0.05; share <= 1; share += 0.05) { const now = inSeason(TREE, 0, [0, 1 - share, share, 0]); assert.ok(apart(now, last) < 0.05, `at ${share}`); last = now; }
});

test('a whole picture turns as each of its colours does', () => {
    for (const mix of Object.values(SEASONS)) for (const grass of [0, 0.5, 1]) {
        const turn = turning(mix), points = [TREE, MEADOW, STAYS.sky].flatMap((color) => [...color.map((one) => one * 255), 255]), before = [...points];
        for (const i of [0, 4, 8]) turn(points, i, grass);
        [TREE, MEADOW, STAYS.sky].forEach((color, n) => { const now = [0, 1].map((one) => inSeason(color, one, mix)); for (let c = 0; c < 3; c++) assert.ok(Math.abs(points[n * 4 + c] / 255 - (now[0][c] * (1 - grass) + now[1][c] * grass)) < 0.03); });
        for (const i of [3, 7, 11]) assert.equal(points[i], before[i]);
    }
});

test('the shader is the same text whatever the season', () => assert.ok(!/undefined|NaN|\$\{/.test(TURNING)));

test('where something was in blossom there is grass in autumn and winter, and a bush for the corn', () => {
    const cards = Object.values(PLACES).flatMap(({ hides, cards }) => [...hides, ...cards]), changed = cards.filter((card) => pastBloom(card) !== card);
    assert.ok(changed.some(({ art }) => art === 'encounter/flowers'));
    for (const card of changed) assert.deepEqual(pastBloom(card), { ...card, art: card.art === 'encounter/barley' ? 'encounter/bush' : 'encounter/grass' });
});

test('a tree that has a picture without leaves stands bare in winter, with snow and without, and keeps them in autumn', () => {
    const oak = { art: 'sprites/tree-oak', x: 1, z: -8, height: 6 }, bare = { ...oak, art: 'sprites/tree-oak-bare' };
    assert.deepEqual([pastBloom(oak), pastBloom(oak, true), inSnow(oak)], [oak, bare, { ...bare, tone: undefined }]);
});
