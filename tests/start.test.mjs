import { test } from 'node:test';
import assert from 'node:assert/strict';
import { project, windowCamera } from '../src/scene3d/maths.js';
import { existsSync, readFileSync } from 'node:fs';
import { HILLS, seasonOf, seasonsAt } from '../src/data/hills.js';
import { hillAt } from '../src/start/between.js';
import { SURROUNDINGS } from '../src/data/surroundings.js';
import { reliefMesh, unpackLayer } from '../src/scene3d/relief.js';
import { EYE, distanceAt, shiftOf, tallOn, windowOn } from '../src/start/window.js';

const PAINTING = { horizon: 0.505, slope: 2, columns: 48, rows: 84, aspect: 48 / 84 };
const TOP = 0.582;
const SCREENS = [[360, 640], [412, 892], [740, 340], [1440, 900]];

/** Where the page's own background has a spot of the painting (start.css): `TOP` of it at `stand` of the screen, as far as it still covers the screen. */
function onThePage(u, v, width, height, stand) {
    const wide = Math.max(width * 1.16, height * (1.06 * 48) / 84), tall = wide / PAINTING.aspect;
    return [(width - wide) * 0.5 + u * wide, Math.max(height - tall, Math.min(0, stand * height - TOP * tall)) + v * tall];
}
const px = ({ x, y }, width, height) => [((x + 1) / 2) * width, ((1 - y) / 2) * height];

test('with the eye at rest the painting in depth lies exactly on the painting of the page', () => {
    for (const [width, height] of SCREENS) for (const stand of [TOP, 0.5, 0.45]) {
        const { hung, window } = windowOn(PAINTING, TOP, width, height, stand), view = windowCamera({ eye: EYE, window, near: 0.1, far: 100 });
        for (const [u, v] of [[0, 0], [1, 0], [0.5, 0.505], [0.3, 0.6], [1, 1]]) {
            const seen = px(project(view, [(u - 0.5) * hung.wide, EYE[1] + (PAINTING.horizon - v) * hung.high, 0]), width, height), wanted = onThePage(u, v, width, height, stand);
            wanted.forEach((one, i) => assert.ok(Math.abs(one - seen[i]) < 0.02, `${width}x${height} ${stand} ${u} ${v}: ${seen} instead of ${wanted}`));
        }
    }
});

test('on every hill the dragon stands in the light of that hour, and it is always easy to see', () => {
    for (const [season, hours] of Object.entries(HILLS)) for (const [hour, { place, dragon: [r, g, b], thrown, light }] of Object.entries(hours)) {
        assert.ok(SURROUNDINGS[place], `${season}, ${hour}: ${place}`);
        const bright = 0.3 * r + 0.59 * g + 0.11 * b;
        assert.ok(bright >= 0.7 && bright <= 1, `${season}, ${hour}: ${bright}`);
        assert.ok(bright < 1 || light === 1, `${season}, ${hour}: darker with the things beside it`);
        assert.ok(thrown > 0 && thrown <= 1);
    }
    assert.ok(SURROUNDINGS['start-winter'].gives > SURROUNDINGS.start.gives, 'snow lights it up from below');
});

test('the dragon moves as the hill under its feet does', () => {
    const [width, height] = [412, 892], near = new Uint8Array(49 * 85).fill(128), { hung, unit, window } = windowOn(PAINTING, TOP, width, height);
    const distance = distanceAt(PAINTING, near, TOP, width, height, { x: 200, y: 500 }), aside = 0.4;
    const x = (eye) => px(project(windowCamera({ eye: [eye, EYE[1], EYE[2]], window, near: 0.1, far: 100 }), [0, 0, EYE[2] - distance]), width, height)[0];
    assert.ok(Math.abs(x(aside) - x(0) - shiftOf(aside, distance) / unit) < 0.01);
    assert.equal(shiftOf(aside, EYE[2]), 0, 'what stands in the plane of the window stays where it is');
    assert.ok(Math.abs(distance - (2 * EYE[1] * EYE[2]) / (hung.high * (128 / 255))) < 1e-9, 'as far away as the relief has it');
});

test('a phone held sideways has the hill higher up, and the eye has room there, too', () => {
    const css = readFileSync(new URL('../src/start/start.css', import.meta.url), 'utf8'), stand = Number(css.match(/orientation: landscape\) \{\s+\.start \{ --stand: (\d+);/)[1]) / 100;
    for (const { relief: art, top } of Object.values(HILLS.summer)) {
        assert.ok(stand < top / 100 && css.includes(`--top: ${top};`), `${art}: the same height in the page as in the data`);
        for (const [width, height] of [[640, 360], [780, 360], [915, 412]]) {
            const { room } = windowOn({ aspect: PAINTING.aspect, ...JSON.parse(readFileSync(new URL(`../public/art/deep/${art}.json`, import.meta.url), 'utf8')) }, top / 100, width, height, stand);
            assert.ok(room.up > 0.05 && room.down > 0.05, `${art} ${width}x${height} ${JSON.stringify(room)}`);
        }
    }
});

test('however far the eye moves, it never sees past the edge of the painting, and it always has some room', () => {
    for (const { relief: art, top } of Object.values(HILLS.summer)) {
        const numbers = { aspect: PAINTING.aspect, ...JSON.parse(readFileSync(new URL(`../public/art/deep/${art}.json`, import.meta.url), 'utf8')) };
        for (const [width, height] of [...SCREENS, [360, 780], [320, 560], [800, 1280], [1280, 720], [2560, 1080]]) {
            const { hung, room, window } = windowOn(numbers, top / 100, width, height), where = `${art} ${width}x${height}`;
            assert.ok(room.aside > 0.12 && room.up > 0.05 && room.down > 0.05, `${where} ${JSON.stringify(room)}`);
            assert.ok(tallOn(numbers.aspect, width, height) >= height, where);
            // the far layer has no holes: its outermost knots are the edge of the painting
            const { positions } = reliefMesh(numbers, unpackLayer(numbers.behind), hung, EYE);
            for (const [x, y] of [[-room.aside, 0], [room.aside, 0], [0, room.up], [0, -room.down]]) {
                const view = windowCamera({ eye: [x, EYE[1] + y, EYE[2]], window, near: 0.1, far: 100 }), seen = { left: 9, right: -9, top: -9, bottom: 9 };
                for (let i = 0; i < positions.length; i += 3) {
                    const at = project(view, [positions[i], positions[i + 1], positions[i + 2]]);
                    seen.left = Math.min(seen.left, at.x); seen.right = Math.max(seen.right, at.x); seen.top = Math.max(seen.top, at.y); seen.bottom = Math.min(seen.bottom, at.y);
                }
                assert.ok(seen.left <= -1 && seen.right >= 1 && seen.top >= 1 && seen.bottom <= -1, `${where} eye ${x.toFixed(2)} ${y.toFixed(2)}: ${JSON.stringify(seen)}`);
            }
        }
    }
});

test('every season has its months, what is listed is painted, and only the colours differ', () => {
    assert.deepEqual([0, 1, 2, 4, 5, 7, 8, 10, 11].map(seasonOf), ['winter', 'winter', 'spring', 'spring', 'summer', 'summer', 'autumn', 'autumn', 'winter']);
    for (const hours of Object.values(HILLS)) for (const [hour, { art, relief }] of Object.entries(hours)) {
        assert.equal(relief, HILLS.summer[hour].art);
        for (const layer of ['near', 'behind']) assert.ok(existsSync(new URL(`../public/art/deep/${art}-${layer}.webp`, import.meta.url)), `${art}-${layer}`);
    }
});

test('one season goes over into the next within two weeks, a little every day', () => {
    assert.deepEqual(seasonsAt(2027, 0, 15), { from: 'winter', to: 'winter', share: 0 });
    assert.deepEqual(seasonsAt(2027, 2, 1), { from: 'winter', to: 'spring', share: 0.5 });
    assert.deepEqual(seasonsAt(2026, 11, 7), { from: 'autumn', to: 'winter', share: 0.5 + 6 / 14 });
    const on = (day) => { const date = new Date(Date.UTC(2027, 0, day)); return seasonsAt(2027, date.getUTCMonth(), date.getUTCDate()); };
    let before = on(1), turns = 0;
    for (let day = 2; day <= 365; day++) {
        const now = on(day), amount = ({ from, to, share }, season) => (from === season ? 1 - share : 0) + (to === season ? share : 0);
        for (const season of Object.keys(HILLS)) assert.ok(Math.abs(amount(now, season) - amount(before, season)) < 0.08, `day ${day}: ${season}`);
        if (now.share && !before.share) turns += 1;
        before = now;
    }
    assert.equal(turns, 4);
});

test('the hill goes over from hour to hour and from season to season, never with more than two paintings', () => {
    const winter = { from: 'winter', to: 'winter', share: 0 }, spring = { from: 'winter', to: 'spring', share: 0.25 };
    for (const [dark, hour] of [[0, 'day'], [1, 'dusk'], [2, 'night']]) assert.deepEqual(hillAt(dark, winter), { ...HILLS.winter[hour], arts: [HILLS.winter[hour].art], part: 0 });
    const evening = hillAt(0.25, winter);
    assert.deepEqual([evening.arts, evening.part, evening.art], [['start-winter', 'start-winter-dusk'], 0.25, 'start-winter']);
    assert.ok(evening.light < 1 && evening.light > HILLS.winter.dusk.light && evening.dragon.length === 3);
    assert.deepEqual([hillAt(0, spring).arts, hillAt(0, spring).part], [['start-winter', 'start-spring'], 0.25]);
    assert.deepEqual(hillAt(1.5, spring).arts, ['start-winter-dusk', 'start-winter-night'], 'in the evening it is the nearer season');
    assert.deepEqual(hillAt(1.5, spring, true), { ...HILLS.winter.night, arts: ['start-winter-night'], part: 0 }, 'a slow phone shows one of them');
});
