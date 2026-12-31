// The adventure's map, an island with one path (src/data/island.js, src/adventure/island/), and walking by keys in a level.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { AMBIENT_ISLAND } from '../src/data/ambientIsland.js';
import { ISLAND } from '../src/data/island.js';
import { FINALE, ISLANDS } from '../src/data/islands.js';
import { MARKS, cloudsOver, marksAt } from '../src/adventure/island/marks.js';
import { BESIDE, LONG, besideClouds, islandNow, islandOn, lookAhead, lookUp, nearestOn, nextAlong, onPath, seenOn, signInSight, signShift, walkSeconds } from '../src/adventure/island/way.js';
import { levelChoices, newState, readIsland } from '../src/adventure/rules.js';
import { keyStep } from '../src/adventure/steps.js';
import { finaleChoice, mapPlaces } from '../src/adventure/story.js';
import { netMesh, placeOf, unpackFar } from '../src/kit/net.js';
import { within } from '../src/kit/pan.js';
import { overMouth, wordsAt } from '../src/kit/words-at.js';
import { CELLS } from '../src/ambient/timing.js';

const IDS = [...ISLANDS.map((level) => level.id), FINALE.id], WINDOWS = [[360, 780], [360, 640], [320, 568], [412, 915], [390, 780], [740, 360], [667, 375], [768, 1024], [1280, 760], [1920, 1080], [600, 600], [2560, 1080]];
const now = (book = {}, at) => islandNow(levelChoices(ISLANDS, book.me), finaleChoice(book, 'me', mapPlaces(ISLANDS), FINALE), at);
const BOOK = { me: { version: 2, finished: { 'four-stones': true, sea: true }, secrets: { sea: true }, states: {} } };

test('the island: every level and the finale has its place on it, in their order along the path, the finale at its end', () => {
    assert.deepEqual(Object.entries(ISLAND.places).sort(([, a], [, b]) => a.stand - b.stand).map(([id]) => id), IDS, 'a level without a place on the island, or a place without a level: scripts/build-island.py');
    for (const file of ['island.webp', 'island.json']) assert.ok(existsSync(new URL(`../public/art/deep/${file}`, import.meta.url)), file);
    for (const file of Object.values(MARKS)) assert.ok(existsSync(new URL(`../public/art/${file}.webp`, import.meta.url)), file);
    for (const [id, { at, stand, box, out }] of Object.entries(ISLAND.places)) {
        const [x, y, z] = onPath(stand), apart = Math.hypot(at[0] - x, at[1] - y, at[2] - z);
        assert.ok(apart > 15 && apart < 42, `${id}: the dragon stands beside it, not in it (${Math.round(apart)} m)`);
        assert.ok((x - at[0]) * out < -15, `${id}: its sign hangs at the other side`);
        assert.ok(box[0] < box[2] && box[1] < box[3] && box[0] > 0.06 && box[2] < 0.94 && box[1] > 0.06 && box[3] < 0.94, `${id} lies well inside the painting`);
    }
});

test('the path: one line without gaps over all parts of the island, nowhere steeper than a dragon walks, up to the highest place', () => {
    for (let i = 1; i < ISLAND.path.length; i++) {
        const [a, b] = [ISLAND.path[i - 1], ISLAND.path[i]], long = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        assert.ok(long < ISLAND.step * 1.8, `${i}: ${long}`);
    }
    assert.deepEqual(onPath(-5), ISLAND.path[0]);
    for (const [i, end] of onPath(LONG + 5).entries()) assert.ok(Math.abs(end - ISLAND.path.at(-1)[i]) < 1e-9);
    const across = ISLAND.path.map(([x]) => x), high = ([, y, z]) => (y * ISLAND.away) / (ISLAND.away - z); // where it is seen
    assert.ok(Math.max(...across) - Math.min(...across) > ISLAND.unit[0] * 0.55, 'it leads over the whole width');
    assert.ok(ISLAND.path.every((point) => high(point) <= high(ISLAND.path.at(-1)) + 1));
    assert.ok(walkSeconds(LONG) <= 2.6 && walkSeconds(3) > 0.3);
});

test('the painting has its depth: the path lies on it, and fills the picture', () => {
    const net = JSON.parse(readFileSync(new URL('../public/art/deep/island.json', import.meta.url), 'utf8')), far = unpackFar(net), { columns, rows } = net, apart = [];
    assert.equal(far.length, (columns + 1) * (rows + 1));
    for (const [i, [x, y, z]] of ISLAND.path.entries()) {
        const share = ISLAND.away / (ISLAND.away - z), u = 0.5 + (x * share) / ISLAND.unit[0], v = 0.5 - (y * share) / ISLAND.unit[1], there = far[Math.round(v * rows) * (columns + 1) + Math.round(u * columns)];
        apart.push(Math.abs(there - (ISLAND.away - z)));
        assert.ok(apart[i] < 55, `${i}: ${Math.round(there)} m, not ${Math.round(ISLAND.away - z)}`); // the top of a tree before it at the most
    }
    assert.ok(apart.filter((metres) => metres < 6).length > apart.length * 0.8, 'the dragon walks on the ground that is painted there');
    const { positions, uvs } = netMesh(ISLAND, { ...net, far });
    let [low, high] = [1, 0];
    for (let i = 0; i < uvs.length; i += 2) { low = Math.min(low, uvs[i]); high = Math.max(high, uvs[i]); }
    assert.ok(Math.abs(low) < 1e-6 && Math.abs(high - 1) < 1e-6, 'from edge to edge');
    assert.equal(positions.length, columns * rows * 18);
    const [x] = placeOf(ISLAND, 0.5, 0.5, 700);
    assert.equal(x, 0);
});

test('in every window every place can be brought into sight, large enough for a finger, none on another, its sign on no other place', () => {
    for (const [width, height] of WINDOWS) {
        const seen = islandOn(width, height), all = Object.entries(seen.places), size = `${width}x${height}`;
        for (const [id, box] of all) {
            assert.ok(box.width >= 48 && box.height >= 48, `${id} at ${size}`);
            const camera = within(seen, { x: box.x + box.width / 2, y: box.y + box.height / 2, zoom: 1 }, width, height), left = box.x - camera.x + width / 2, top = box.y - camera.y + height / 2;
            assert.ok(left >= 0 && left + box.width <= width && top >= 0 && top + box.height <= height, `${id} at ${size}: ${[left, top].map(Math.round)}`);
        }
        for (const [i, [id, a]] of all.entries()) for (const [other, b] of all.slice(i + 1)) {
            const x = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x), y = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
            assert.ok(x <= 0 || y <= 0 || x * y < 0.12 * Math.min(a.width * a.height, b.width * b.height), `${id} and ${other} at ${size}`);
            const [one, two] = [[id, a], [other, b]].map(([name, { foot }]) => [foot.x + ISLAND.places[name].out * 12, foot.y]); // chooser.css: a sign is 104 px wide at most, three lines high
            assert.ok(Math.abs(one[0] - two[0]) >= 104 || Math.abs(one[1] - two[1]) >= 60, `the signs of ${id} and ${other} at ${size}`);
        }
        for (const [x, y, zoom] of [[-1e5, -1e5, 1], [1e5, 1e5, 1], [0, 1e5, 3]]) { // the painting never ends in the window
            const camera = within(seen, { x, y, zoom }, width, height), [w, h] = seen.size.map((side) => (side * seen.unit) / 2);
            assert.ok(camera.x - width / 2 / camera.zoom >= seen.middle[0] - w - 0.01 && camera.x + width / 2 / camera.zoom <= seen.middle[0] + w + 0.01, size);
            assert.ok(camera.y - height / 2 / camera.zoom >= seen.middle[1] - h - 0.01 && camera.y + height / 2 / camera.zoom <= seen.middle[1] + h + 0.01, size);
        }
    }
});

test('on an upright phone the island is wider than the window: at the edge of every rest the way to the next place is seen', () => {
    for (const [width, height] of [[360, 780], [390, 780], [412, 915], [360, 640]]) {
        const seen = islandOn(width, height), all = IDS.map((id) => ISLAND.places[id]);
        assert.ok(seen.size[0] * seen.unit > width * 2);
        for (const [i, { stand }] of all.entries()) {
            const [x, y] = seenOn(seen, onPath(stand)), [goal] = i + 1 < all.length ? seenOn(seen, all[i + 1].at) : [x], camera = within(seen, { x: lookAhead(x, goal, width, 136, BESIDE * seen.unit), y, zoom: 1 }, width, height);
            assert.ok(Math.abs(x - camera.x) <= width / 2 - 14 * seen.unit, `${IDS[i]} at ${width}x${height}: the dragon`);
            assert.ok(goal === x || Math.sign(goal - x) * (camera.x - x) > 0, `${IDS[i]} at ${width}x${height}: room towards the next place`);
        }
    }
    assert.equal(lookAhead(100, 100, 400, 0, 60), 100);
    assert.equal(lookAhead(100, 140, 400, 0, 60), 120, 'both in sight: the eye is between them');
    assert.equal(lookAhead(100, -9000, 400, 0, 60), 100 - 100);
    assert.equal(lookAhead(100, 330, 400, 180, 60), 100 + 120, 'its sign would be cut: a little further');
    assert.equal(lookAhead(100, 380, 400, 180, 60), 100 + 100, 'too far for all of it: the dragon stays in sight');
    assert.equal(lookAhead(100, 900, 400, 180, 60, 40), 100 + 50, 'far out of the window: the sign of its own place, 60 px behind it, stays whole');
    assert.equal(lookAhead(100, -900, 400, 180, 60, 40), 100 - 100, 'or 60 px before it');
});

test('the eye goes to a new place first when its sign is not all in the window', () => {
    const place = { x: 180, width: 40, foot: { y: 300 } }, sign = { wide: 136, tall: 48 }, at = (x, y = 300, zoom = 1) => signInSight({ x, y, zoom }, place, sign, 360, 640);
    assert.ok(at(200));
    assert.ok(at(200 - 112) && !at(200 - 113), 'at the right edge');
    assert.ok(at(200 + 112) && !at(200 + 113), 'at the left edge');
    assert.ok(!at(200, 300 + 300) && !at(200, 300 - 300), 'above and below');
    assert.ok(!at(200 - 112, 300, 1.7), 'nearer, and it is out');
});

test('a tap finds the path under it; up and down lead from place to place', () => {
    const seen = islandOn(390, 780), [x, y] = seenOn(seen, onPath(200)), found = nearestOn(seen, [x + 3, y]);
    assert.ok(Math.abs(found.s - 200) <= ISLAND.step && found.apart < 8);
    assert.ok(nearestOn(seen, [4, 4]).apart > 100);
    let s = now().s;
    for (const id of IDS) { assert.equal(nextAlong(s, 1), id); s = ISLAND.places[id].stand; }
    assert.equal(nextAlong(s, 1), null);
    assert.equal(nextAlong(s, -1), IDS.at(-2));
    assert.equal(nextAlong(ISLAND.places[IDS[0]].stand, -1), null);
});

test('what the island shows: a fresh child sees the first place and clouds; progress shows at the places and over the summit', () => {
    const fresh = now();
    assert.deepEqual(fresh.spots.map((spot) => spot.id), IDS);
    assert.deepEqual(fresh.spots.filter((spot) => spot.open).map((spot) => spot.id), [IDS[0]]);
    assert.equal(fresh.spots.at(-1).theme, 'summit');
    assert.equal(fresh.spots.at(-1).total, mapPlaces(ISLANDS).length);
    const by = Object.fromEntries(now(BOOK, 'sea').spots.map((spot) => [spot.id, spot])), art = { width: 100, height: 50 };
    const pictures = { cloud: art, mist: art, flag: art, lantern: art, glitter: art, emberLit: art, emberDark: art, light: art };
    const there = (id, ...more) => marksAt(by[id], ISLAND.places[id], 40, pictures, ...more).map(({ key }) => key.slice(id.length + 1));
    assert.deepEqual(there('sea', 0), ['flag']);
    assert.deepEqual(there('four-stones', 0), ['flag', 'glitter'], 'its crystal still waits');
    assert.deepEqual(there('cavern', 0), ['light'], 'here it goes on');
    assert.equal(there('crystal', null).filter((key) => key.startsWith('cloud')).length, 3);
    assert.equal(there('cavern', 0, 0.5).filter((key) => key.startsWith('cloud')).length, 3, 'its clouds draw aside');
    assert.equal(there('summit', 0).filter((key) => key.startsWith('ember')).length, mapPlaces(ISLANDS).length);
    assert.deepEqual(marksAt({ ...by.cavern, begun: true }, { at: [0, 0, 0], out: 1 }, 40, pictures, null).map(({ key }) => key), ['cavern-light', 'cavern-lantern']);
    const keys = now(BOOK).spots.flatMap((spot) => marksAt(spot, ISLAND.places[spot.id], 40, pictures, 1).map(({ key }) => key));
    assert.equal(new Set(keys).size, keys.length, 'every thing has a name of its own');
});

test('where the dragon stands on the island: before the place it was at last; anything else is the beach', () => {
    assert.equal(now(BOOK, 'sea').s, ISLAND.places.sea.stand);
    for (const broken of [undefined, null, 7, 'nowhere', {}, ['sea'], 'snow' /* still under clouds */]) assert.ok(now(BOOK, broken).s < ISLAND.places[IDS[0]].stand, JSON.stringify(broken));
});

test('what moves over the island: known kinds, on the painting', () => {
    for (const [time, lines] of Object.entries(AMBIENT_ISLAND)) for (const { kind, at, size } of lines) {
        assert.ok(CELLS[kind], `${time}: ${kind}`);
        assert.ok(size > 0 && size < (kind === 'lamp' ? 0.1 : 0.03));
        for (const [x, y] of at) assert.ok(x > 0 && x < 1 && y > 0 && y < 1);
    }
});

test('arrow keys: one tile the way the key points, up is a row further back; a thing is visited, water and the rim stop', () => {
    const island = readIsland({ id: 't', name: 't', gems: 1, wish: 1, chests: ['gem'], rows: ['~~~~~', '~.C.~', '~.@.~', '~...~', '~~~~~'] });
    const state = newState(island);
    assert.deepEqual([state.x, state.y], [2, 2]);
    assert.deepEqual(keyStep(island, state, 'ArrowLeft'), { walk: { x: 1, y: 2 } });
    assert.deepEqual(keyStep(island, state, 'ArrowRight'), { walk: { x: 3, y: 2 } });
    assert.deepEqual(keyStep(island, state, 'ArrowDown'), { walk: { x: 2, y: 3 } });
    assert.equal(keyStep(island, state, 'ArrowUp').visit.kind, 'chest');
    assert.deepEqual(keyStep(island, { ...state, y: 3 }, 'ArrowDown'), { blocked: true });
    assert.deepEqual(keyStep(island, { ...state, x: 0, y: 0 }, 'ArrowLeft'), { blocked: true });
    for (const key of ['Enter', ' ', 'a', 'Escape', 'Tab']) assert.equal(keyStep(island, state, key), null);
});

test('where nearly the whole island is in the window, the ember lights over the summit are in it, too, and the dragon stays in it', () => {
    const picture = { width: 96, height: 96 }, { summit } = ISLAND.places, lands = onPath(islandNow([], null, null).s), spot = { id: 'summit', theme: 'summit', open: true, finished: true, pieces: 3, total: 7 };
    const all = new Proxy({}, { get: () => picture }), lights = marksAt(spot, summit, 28, all, null).filter(({ key }) => key.includes('ember'));
    assert.equal(lights.length, 7);
    for (const [width, height] of [[1366, 700], [1280, 720], [1920, 1080], [1024, 600]]) {
        const seen = islandOn(width, height), [x, feet] = seenOn(seen, lands), camera = within(seen, { x, y: lookUp(seen, feet - 20 * seen.unit, feet, height), zoom: 1 }, width, height);
        const highest = Math.min(...lights.map(({ at: [sx, sy, sz], height: tall }) => seenOn(seen, [sx, sy + tall, sz])[1]));
        assert.ok(highest >= camera.y - height / 2, `${width}x${height}: lights ${highest - camera.y + height / 2} px over the edge`);
        assert.ok(feet <= camera.y + height / 2 - 10 * seen.unit, `${width}x${height}: the dragon has ground under it`);
    }
    const low = islandOn(780, 360), [, feet] = seenOn(low, lands); // much larger than the window: it looks at the dragon
    assert.equal(lookUp(low, feet - 20 * low.unit, feet, 360), feet - 20 * low.unit);
});

test('what the dragon says hangs over it inside the window, and beside the sign it is to be read with', () => {
    const size = [250, 58];
    for (const [width, height] of WINDOWS) for (const x of [30, width / 2, width - 30]) for (const y of [150, height * 0.6, height - 40]) {
        const sign = [x - 160, y - 60, x - 60, y - 10], { left, top, tip } = wordsAt([x, y], size, [width, height], 80, [sign]);
        assert.ok(left >= 0 && left + size[0] <= width && top >= 80 && (tip === null || (top + size[1] < y && tip >= 20 && tip <= size[0] - 20)), `${width}x${height} ${x} ${y}: ${left} ${top} ${tip}`);
        const covered = (at) => Math.max(0, Math.min(at + size[0], sign[2]) - Math.max(at, sign[0]));
        assert.ok(tip === null || covered(left) <= covered(Math.max(8, Math.min(width - 258, x - 125))), 'no more of the sign than right over it');
    }
    assert.equal(wordsAt([100, 90], size, [390, 780], 80, []).tip, null, 'no room over its head: under the header');
    const over = wordsAt([276, 470], [190, 58], [360, 640], 70, [[165, 410, 225, 432]]);
    assert.ok(over.tip && over.top + 58 <= 410 && over.top > 300, `a name right beside its head: the words hang above that, ${over.top}`);
    assert.ok(wordsAt([258, 555], [223, 79], [360, 640], 66, [[61, 443, 129, 491], [31, 496, 135, 537]]).tip, 'a sign that reaches only into its round end does not send it away from the dragon');
    const between = wordsAt([446, 690], [418, 72], [1180, 800], 80, [[178, 622, 283, 664], [748, 636, 862, 676]]);
    assert.ok(between.left >= 283 && between.left + 418 <= 748, 'between two signs it covers neither');
    const name = [227, 216, 323, 244], leans = wordsAt([232, 252], [212, 40], [360, 640], 66, [name], 60);
    assert.ok(leans.tip !== null && leans.left + 212 <= name[0] && wordsAt([232, 252], [212, 40], [360, 640], 66, [name]).left + 212 > name[0], 'only where it may lean it goes past a name right over the head');
});

test('a sign goes aside as far as it takes to be read, but only that of a place in the window', () => {
    assert.equal(signShift(20, 100, 246), 38);
    assert.equal(signShift(240, 100, 246), -52);
    assert.equal(signShift(120, 100, 246), 0);
    assert.equal(signShift(-10, 100, 246), 0);
    assert.equal(signShift(300, 100, 246), 0);
});

test('at a place in the clouds the dragon stops beside them, where all of it is seen', () => {
    for (const id of IDS) {
        const place = ISLAND.places[id], wide = ((place.box[2] - place.box[0]) * ISLAND.unit[0] * (ISLAND.away - place.at[2])) / ISLAND.away, [left, low, right, high] = cloudsOver(place, wide, ISLAND.away);
        const s = besideClouds(id, [left, low, right, high]), [x, y, z] = onPath(s), share = ISLAND.away / (ISLAND.away - z);
        assert.ok(s > place.stand - 91 && s < place.stand + 41, `${id}: ${s - place.stand}`);
        assert.ok(x * share < left - 4 || x * share > right + 4 || y * share > high || (y + 15) * share < low, `${id}: in the clouds`);
    }
});

test('in a wide window words hang over the mouth and over all that would be hidden, and grow upwards', () => {
    const dragon = [235, 480, 385, 640], well = [415, 361, 600, 362], { middle, bottom } = overMouth([311, 535], [426, 140], 1280, 60, [dragon, well]);
    assert.equal(middle, 311);
    assert.ok(bottom < well[1] && bottom > well[1] - 20, 'over the roof of the well, no higher than it takes');
    assert.equal(overMouth([311, 535], [200, 140], 1280, 60, [dragon, well]).bottom, dragon[1] - 8, 'short words hang right over the dragon');
    assert.equal(overMouth([60, 535], [200, 140], 1280, 60, [dragon]).middle, 108, 'inside the window');
    assert.equal(overMouth([183, 207], [285, 90], 780, 40, [[130, 170, 230, 260], [264, 128, 360, 129]]), null, 'no room under the header');
    assert.equal(overMouth([311, 735], [426, 140], 1280, 60, [well]), null, 'too far away');
});
