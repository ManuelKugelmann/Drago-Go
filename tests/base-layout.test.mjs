import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { DISCOVERIES, PASTIMES, ROOMS, ROOM_FOR_MOOD, SIGNS, pastimeLine } from '../src/data/base.js';
import { GAMES } from '../src/games/games.js';
import { HOLLOW } from '../src/data/hollow.js';
import { homeLayout, kinOf, roomsIn } from '../src/base/layout.js';
import { bedsFirst } from '../src/base/world/room.js';
import { lying } from '../src/base/hollow/heap.js';
import { heapBefore, heapInside, lampInside, openOf, pieceBehind, vistaBehind } from '../src/base/hollow/relief.js';
import { FEET, LEDGE, LEDGES } from '../src/data/heaps.js';
import { STONES } from '../src/data/heapStones.js';
import { boardBox, boardShape, pieceMesh, wordsMesh } from '../src/base/hollow/signs.js';
import { SIGNS_END, doorAt, dragonSeen, firstLook, hasRoom, hollowOn, isBehind, isCut, isOnWords, isSeen, lookFor, placeBefore, standsAt, walkIn, walkedPast, WALKED } from '../src/base/hollow/window.js';
import { FLOORS } from '../src/data/hollowFloors.js';
import { SPILLS } from '../src/data/hollowSpills.js';
import { HOLLOW_THINGS } from '../src/data/hollowThings.js';
import { farAt, knotAt, netMesh, placeOf, trianglesOf, unpackFar } from '../src/kit/net.js';
import { cameraBetween, eyeOn, gripped, nearShot, pointAt, within } from '../src/kit/pan.js';
import { project, windowCamera } from '../src/scene3d/maths.js';

const MOODS = ['hungry', 'happy', 'curious', 'sick'], KINDS = ['fire', 'ice', 'water', 'forest', 'desert', 'mountain', 'sky'];
const dragons = (count, kindOf = (i) => KINDS[i % KINDS.length], moodOf = (i) => MOODS[i % MOODS.length]) => Array.from({ length: count }, (_, i) => ({ friend: { id: `d${i}`, category: kindOf(i), since: 1000 + i }, mood: moodOf(i) }));
const where = (rooms) => Object.fromEntries(rooms.flatMap((room) => room.friends.map((id) => [id, room.id])));

const [FIRST, LAST] = [Math.min(...HOLLOW.wings.map(({ across }) => across[0])), Math.max(...HOLLOW.wings.map(({ across }) => across[1]))]; // shares of the painting: as far as its wings go

test('a dragon out of the window, or behind the basket or the notice board, is not seen', () => {
    assert.deepEqual([[180, 300], [180, 700], [20, 700], [340, 700], [180, 30], [-4, 300], [364, 300], [180, 744]].map(([x, y]) => isSeen(x, y, 360, 740)), [true, true, false, false, false, false, false, false]);
});

test('every cavern has its opening in the main cavern (what is seen through it: vista.test.mjs)', () => {
    const ids = ROOMS.map((room) => room.id).sort();
    assert.deepEqual(Object.keys(HOLLOW.doors).sort(), ids);
    for (const file of [`${HOLLOW.picture}.webp`, `${HOLLOW.picture}.json`]) assert.ok(existsSync(new URL(`../public/art/deep/${file}`, import.meta.url)), file);
    for (const [id, { box: [left, top, right, bottom], at }] of Object.entries(HOLLOW.doors)) assert.ok(left >= FIRST && right <= LAST && top >= 0 && bottom <= 1 && left < right && top < bottom && at[2] < HOLLOW.away / 2, id);
    for (const { picture } of HOLLOW.wings) assert.ok(existsSync(new URL(`../public/art/deep/${picture}.webp`, import.meta.url)), picture);
    for (const room of ROOMS) {
        for (const thing of room.things) assert.ok(SIGNS[thing], thing);
    }
    for (const one of DISCOVERIES) assert.ok(ids.includes(one.room), one.id);
});

test('the elements go upwards: embers at the foot, ice at the top; they and the gates into other lands have the large openings', () => {
    const { doors } = HOLLOW, height = (id) => (doors[id].box[1] + doors[id].box[3]) / 2, large = Object.keys(doors).filter((id) => id.startsWith('cave-')), gates = ROOMS.filter(({ leads }) => leads).map(({ id }) => id);
    for (const id of Object.keys(doors)) if (id !== 'cave-ice') assert.ok(height('cave-ice') < height(id) + 0.09, `${id} over the ice`);
    assert.ok(height('cave-fire') > height('cave-water') && height('cave-desert') > height('cave-forest'));
    for (const id of Object.keys(doors)) if (!large.includes(id) && !gates.includes(id)) for (const one of large) assert.ok(doors[one].half > doors[id].half * 1.2, `${one} beside ${id}`);
});

const WINDOWS = [[360, 780], [360, 640], [320, 560], [412, 915], [780, 360], [667, 375], [640, 330], [768, 1024], [1024, 768], [1280, 800], [1920, 1080], [600, 600]];
/** Where a box of the overview is in the window. */
const seenAt = ({ x, y, width: w, height: h }, camera, width, height) => [(x - camera.x) * camera.zoom + width / 2, (y - camera.y) * camera.zoom + height / 2, w * camera.zoom, h * camera.zoom];
test('in every window every opening can be brought into sight, large enough for a finger, none over another', () => {
    for (const [width, height] of WINDOWS) {
        const seen = hollowOn(width, height), all = Object.entries(seen.doors), size = `${width}x${height}`;
        for (const [id, box] of all) {
            assert.ok(box.width >= 48 && box.height >= 48, `${id} at ${size}: ${Math.round(box.width)}x${Math.round(box.height)}`);
            const [x, y, w, h] = seenAt(box, within(seen, { x: box.x + box.width / 2, y: box.y + box.height / 2, zoom: 1 }, width, height), width, height), room = [width, height - seen.front];
            for (const [from, long, whole] of [[x, w, room[0]], [y, h, room[1]]]) assert.ok(from >= -0.15 * long - 8 && from + long <= whole + 0.3 * long + 8, /* in front stand three things, no wall */ `${id} at ${size}: ${[x, y, w, h].map(Math.round)}`);
        }
        for (const [i, [id, a]] of all.entries()) for (const [other, b] of all.slice(i + 1)) {
            const x = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x), y = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
            assert.ok(x <= 0 || y <= 0 || x * y < 0.2 * Math.min(a.width * a.height, b.width * b.height), `${id} and ${other} at ${size}`);
        }
    }
});

test('however the child pans and zooms, the picture never ends in the window, and what a finger holds stays under it', () => {
    for (const [width, height] of WINDOWS) {
        const seen = hollowOn(width, height), { unit, middle } = seen, [w, h] = seen.size.map((side) => (side * unit) / 2), wild = [-1e5, 0, 1e5];
        for (const zoom of [0.2, 1, 1.6, 9]) for (const x of wild) for (const y of wild) {
            const camera = within(seen, { x, y, zoom }, width, height), [left, top, wide, high] = seenAt({ x: middle[0] - w, y: middle[1] - h, width: 2 * w, height: 2 * h }, camera, width, height);
            assert.ok(left <= 0.01 && left + wide >= width - 0.01 && top <= 0.01 && top + high >= height - 0.01, `${width}x${height}: ${[left, top, wide, high].map(Math.round)}`);
            assert.ok(camera.zoom >= 1 && camera.zoom <= 2.2);
        }
        const start = within(seen, { x: middle[0], y: middle[1], zoom: 1.5 }, width, height), held = [width / 2 + 4, height / 2 + 4], next = gripped(seen, start, held, held, 1.2, width, height);
        const before = pointAt(start, held, width, height), after = pointAt(next, held, width, height);
        assert.ok(Math.hypot(before[0] - after[0], before[1] - after[1]) < 1, `${width}x${height}`);
        const first = firstLook(seen, width, height);
        assert.deepEqual(within(seen, first, width, height), first);
        const cut = Object.keys(HOLLOW.doors).filter((id) => isCut(id, first, seen, width, height));
        if (height >= 400) assert.deepEqual(cut, [], `${width}x${height}: boards behind the signs at the upper edge`);
    }
});

test('who comes in sees a dragon: wherever the only one stands, it is in the window, and the view stays where it was if one is there already', () => {
    for (const [width, height] of WINDOWS) {
        const seen = hollowOn(width, height), start = firstLook(seen, width, height), ids = Object.keys(HOLLOW.doors);
        const isSeen = (id, look) => { const [left, top, right, bottom] = dragonSeen(id, look, seen, width, height); return left >= 0 && right <= width && top >= Math.min(SIGNS_END, height - seen.front - (bottom - top)) - 1 && bottom <= height; };
        assert.deepEqual(lookFor([], seen, width, height), start);
        for (const id of ids) {
            const look = lookFor([id], seen, width, height);
            assert.deepEqual(within(seen, look, width, height), look);
            assert.ok(isSeen(id, look), `${width}x${height} ${id}: ${dragonSeen(id, look, seen, width, height).map(Math.round)}`);
            if ((width >= 360 && width < height) || ['nest', 'cave-forest', 'cave-water', 'play'].includes(id)) assert.deepEqual(ids.filter((one) => isCut(one, look, seen, width, height)), [], `${width}x${height}, a dragon at ${id}: a board hangs behind the signs at the upper edge`);
        }
        const there = ids.find((id) => lookFor([id], seen, width, height).x === start.x && lookFor([id], seen, width, height).y === start.y);
        if (there) assert.deepEqual(lookFor([ids.find((id) => id !== there), there], seen, width, height), start);
    }
});

test('every cavern has its board painted on the rock beside its opening: none over another, over an opening or past the edge, its letters large enough to read', () => {
    const relief = JSON.parse(readFileSync(new URL(`../public/art/deep/${HOLLOW.picture}.json`, import.meta.url))), net = { ...relief, far: unpackFar(relief) };
    assert.deepEqual(Object.keys(HOLLOW_THINGS).sort(), Object.keys(HOLLOW.doors).sort());
    const over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    // the openings are round: the corners of their boxes are rock
    const SPOTS = [0, 0.25, 0.5, 0.75, 1].flatMap((u) => [0, 0.5, 1].map((v) => [u, v])), inRound = (a, [l, t, r, b]) => SPOTS.filter(([u, v]) => Math.hypot(((a[0] + u * (a[2] - a[0])) - (l + r) / 2) / ((r - l) / 2), ((a[1] + v * (a[3] - a[1])) - (t + b) / 2) / ((b - t) / 2)) < 1).length / SPOTS.length;
    for (const [width, height] of WINDOWS) { const { unit, first } = hollowOn(width, height); assert.ok(17 * unit * first >= 10.99 && first < 2.2, `${width}x${height}: ${17 * unit * first}`); }
    const ids = Object.keys(HOLLOW_THINGS);
    for (const [i, id] of ids.entries()) {
        const box = boardBox(id), [left, top, right, bottom] = HOLLOW_THINGS[id].box;
        assert.ok(existsSync(new URL(`../public/art/deep/things/${id}.webp`, import.meta.url)), id);
        assert.ok(left >= FIRST && top >= 0 && right <= LAST && bottom <= 1 && box[0] >= left && box[1] >= top && box[2] <= right && box[3] <= bottom, `${id}: the board is on its piece`);
        assert.ok((box[3] - box[1]) * HOLLOW.unit[1] > 20 && boardShape(id) > 2.4 && boardShape(id) < 9, `${id}: ${boardShape(id)}`);
        for (const [door, { box: opening }] of Object.entries(HOLLOW.doors)) assert.ok(inRound(box, opening) < 0.2, `${id} over ${door}`);
        for (const other of ids.slice(i + 1)) assert.equal(over(box, boardBox(other)), 0, `${id} and ${other}`);
        for (const [mesh, spots] of [[pieceMesh(HOLLOW, net, id), null], [wordsMesh(HOLLOW, net, id), 60]]) {
            assert.ok(mesh.positions.every(Number.isFinite) && mesh.positions.length / 3 === mesh.uvs.length / 2 && (!spots || mesh.uvs.length / 2 === spots), id);
        }
    }
});

test('seen from where the eye rests the painting lies on its body exactly as it was painted', () => {
    const [width, height] = [360, 780], seen = hollowOn(width, height), camera = firstLook(seen, width, height), { eye, window } = eyeOn(seen, camera, [0, 0], width, height), view = windowCamera({ eye, window });
    for (const [u, v] of [[0.3, 0.4], [0.5, 0.5], [0.62, 0.71]]) for (const far of [700, 1300]) {
        const { x, y } = project(view, placeOf(HOLLOW, u, v, far)), px = pointAt(camera, [((x + 1) / 2) * width, ((1 - y) / 2) * height], width, height);
        assert.ok(Math.abs(px[0] - (seen.middle[0] + (u - 0.5) * HOLLOW.unit[0] * seen.unit)) < 0.01 && Math.abs(px[1] - (seen.middle[1] + (v - 0.5) * HOLLOW.unit[1] * seen.unit)) < 0.01, `${px}`);
    }
    const { positions, uvs } = netMesh(HOLLOW, { columns: 2, rows: 1, far: [800, 900, 1000, 800, 900, 1000] });
    assert.equal(positions.length, 36);
    assert.equal(uvs.length, 24);
    assert.deepEqual([positions[2], positions[20]], [HOLLOW.away - 900, HOLLOW.away - 800], 'the farther cell comes first: near rock is drawn over what lies behind it');
    // a painting beside it: its columns lie before the first one
    const beside = netMesh(HOLLOW, { columns: 2, rows: 1, from: -1, to: 2, far: [700, 800, 900, 1000, 700, 800, 900, 1000] }, [-1, 0], 1);
    assert.equal(beside.positions[2], HOLLOW.away - 699);
    assert.ok(beside.positions[0] < positions[18] && beside.uvs[0] === 0 && Math.max(...beside.uvs) === 1);
});

test('behind an opening there is more of the cavern than is seen of it', () => {
    for (const [id, door] of Object.entries(HOLLOW.doors)) {
        const { corners, uv, to } = vistaBehind(HOLLOW, id, 2), flat = corners.map(([x, y, z]) => [(x * HOLLOW.away) / (HOLLOW.away - z) / HOLLOW.unit[0] + 0.5, 0.5 - (y * HOLLOW.away) / (HOLLOW.away - z) / HOLLOW.unit[1]]);
        const [first, , last] = openOf(HOLLOW)(id);
        assert.ok(flat[0][0] < first + 0.01 && flat[1][0] > last - 0.01 && flat[2][1] < door.box[1] && flat[0][1] > door.box[3], id);
        assert.ok(corners[0][2] < door.at[2] && uv.slice(0, 3).every((value) => value > -1e-9 && value < 1 + 1e-9) && uv[3] >= 1 && uv[3] < 1.1, id);
        const lags = (1 - 1 / to) * WALKED[0], spare = Math.min(first - flat[0][0], flat[1][0] - last) * HOLLOW.unit[0];
        assert.ok(lags >= 0 && (lags <= spare + 1e-6 || lags < 1e-9), `${id}: ${lags} of ${spare} while the eye walks along`);
        for (const [other, box] of Object.keys(HOLLOW.doors).map((one) => [one, openOf(HOLLOW)(one)])) if (other !== id && box[1] < flat[0][1] && box[3] > flat[2][1]) assert.ok(Math.min(flat[1][0], box[2]) - Math.max(flat[0][0], box[0]) < 0.012 || box[1] > door.box[3] || box[3] < door.box[1], `${id} is seen through ${other}`);
    }
});

test('the magic sun lies over its own place in what is seen through the great gate', () => {
    const shape = 800 / 650, piece = { left: 0.2, top: 0.3, width: 0.5, height: 0.4 }, { corners, uv: [u0, v0, u1, v1] } = vistaBehind(HOLLOW, 'world', shape), { positions, uvs, colors } = pieceBehind(HOLLOW, 'world', shape, piece, 0.8);
    assert.ok(uvs.every((n) => n > -1e-9 && n < 1 + 1e-9) && colors.every((n) => n === 0.8));
    const seen = (x, y, z) => [x / (HOLLOW.away - z), y / (HOLLOW.away - z)], [left, foot] = seen(...corners[0]), [right, top] = seen(...corners[3]);
    for (let i = 0; i < 6; i++) {
        const [x, y] = seen(...positions.slice(i * 3, i * 3 + 3)), u = u0 + ((x - left) / (right - left)) * (u1 - u0), v = v0 + ((y - top) / (foot - top)) * (v1 - v0);
        assert.ok(Math.abs(u - (piece.left + uvs[i * 2] * piece.width)) < 1e-6 && Math.abs(v - (piece.top + uvs[i * 2 + 1] * piece.height)) < 1e-6, `${u} ${v}`);
        assert.ok(positions[i * 3 + 2] > corners[0][2], 'before the painting');
    }
});

test('a finger finds the opening it is on, or the nearest one within reach', () => {
    const { doors } = hollowOn(360, 780), { x, y, width, height } = doors.pantry;
    assert.equal(doorAt(doors, x + width / 2, y + height / 2), 'pantry');
    assert.equal(doorAt(doors, -9000, 5), null);
    assert.equal(doorAt(doors, x + width / 2, y - 200, 10_000) !== null, true);
});

test('close to an opening its hole fills the window, and the way there never turns back', () => {
    for (const [width, height] of WINDOWS) {
        const seen = hollowOn(width, height), { doors } = seen;
        for (const room of ROOMS) {
            const from = firstLook(seen, width, height), to = nearShot(doors[room.id], width, height);
            assert.ok(to.zoom > 1.2 && to.zoom <= 5, `${room.id} ${to.zoom}`);
            assert.deepEqual(cameraBetween(from, to, 0), from);
            assert.deepEqual(cameraBetween(from, to, 1), to);
            let last = 0;
            for (let t = 0; t <= 1; t += 0.1) { const { zoom } = cameraBetween(from, to, t); assert.ok(zoom >= last); last = zoom; }
        }
    }
});

test('each dragon that needs something is where it is looked after', () => {
    const rooms = homeLayout(dragons(4, () => 'sky')), at = where(rooms);
    for (const [i, mood] of MOODS.entries()) if (ROOM_FOR_MOOD[mood]) assert.equal(at[`d${i}`], ROOM_FOR_MOOD[mood]);
});

test('who needs nothing is anywhere: kitchen, library, meadow and nests are all lived in, and in another part of the day by others', () => {
    const PARTS = ['1/morning', '1/noon', '1/afternoon', '1/dusk', '2/morning'], rooms = ['pantry', 'nook', 'play', 'nest'], been = new Map();
    for (const part of PARTS) for (const count of [4, 6, 8]) {
        const all = homeLayout(dragons(count, (i) => (i % 2 ? 'sky' : KINDS[i / 2]), () => 'happy'), new Set(), new Map(), part);
        for (const id of rooms) { const { friends } = all.find((room) => room.id === id); assert.ok(friends.length >= 1 && friends.length <= Math.ceil(count / 4), `${id} at ${part}: ${friends.length} of ${count}`); }
        if (count === 8) for (const [id, room] of Object.entries(where(all))) been.set(id, new Set([...(been.get(id) ?? []), room]));
    }
    for (const [id, seen] of been) assert.ok(seen.size >= 2, `${id}: ${[...seen]}`);
    for (const room of ROOMS) if (PASTIMES[room.view]) assert.ok(PASTIMES[room.view].says.length <= 60 && Object.entries(PASTIMES[room.view].asks ?? {}).every(([id, line]) => line.length <= 60 && PASTIMES[room.view].games.includes(id)) && PASTIMES[room.view].games.every((id) => GAMES.some((game) => game.id === id)), room.id);
});

test('every cavern where dragons live has games that belong there, and every game belongs somewhere', () => {
    const lived = ROOMS.filter(({ passage }) => !passage);
    for (const { view, id } of lived) assert.ok(PASTIMES[view]?.games.length >= 3, id);
    const placed = new Set(lived.flatMap(({ view }) => PASTIMES[view].games));
    assert.deepEqual(GAMES.map(({ id }) => id).filter((id) => !placed.has(id)), []);
});

test('at night whoever needs nothing sleeps in a nest or with its own kind', () => {
    const all = homeLayout(dragons(14, undefined, () => 'happy'), new Set(), new Map(), '1/night');
    for (const room of all) if (room.friends.length) assert.ok(room.view === 'nests' || room.kind, room.id);
});

test('nobody moves because another one was fed', () => {
    const before = where(homeLayout(dragons(7, () => 'sky', (i) => (i === 3 ? 'sick' : 'happy')))), after = where(homeLayout(dragons(7, () => 'sky', () => 'happy')));
    for (const id of Object.keys(before)) if (id !== 'd3' && before[id] !== 'nest') assert.equal(after[id], before[id], id);
});

test('dragons of one kind dig a cavern of their own with the second of them; they sleep there and nobody of another kind', () => {
    const two = [...dragons(1, () => 'fire', () => 'happy'), { friend: { id: 'b', category: 'fire', since: 9 }, mood: 'happy' }, { friend: { id: 'c', category: 'ice', since: 1 }, mood: 'happy' }];
    const rooms = homeLayout(two, new Set(), new Map(), '1/night'), state = (id) => rooms.find((room) => room.id === id).state;
    assert.deepEqual([state('cave-fire'), state('cave-ice')], ['open', 'rock']);
    assert.deepEqual(where(rooms), { b: 'cave-fire', d0: 'cave-fire', c: 'nest' });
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

/** The net of the main cavern, and where a place in the world is seen in its painting: [across, down, how far away]. */
function hollowRelief() {
    const net = JSON.parse(readFileSync(new URL('../public/art/deep/home.json', import.meta.url)));
    return { ...net, far: unpackFar(net) };
}
const seenIn = ([x, y, z]) => { const share = HOLLOW.away / (HOLLOW.away - z); return [(x * share) / HOLLOW.unit[0] + 0.5, 0.5 - (y * share) / HOLLOW.unit[1], HOLLOW.away - z]; };

test('the far stones that shut a cavern lie behind the rock round about and fill its opening, and are seen through no other', () => {
    const relief = hollowRelief();
    for (const [id, { box: [left, top, right, bottom] }] of Object.entries(HOLLOW.doors)) {
        const { corners, uv } = heapInside(HOLLOW, relief, id, 2), [[x0, foot, deep], , , [x1, head]] = corners.map(seenIn);
        assert.ok(x0 < left + 0.01 && x1 > right - 0.01 && foot > bottom && head < top, id);
        for (const [u, v] of [[left, top], [right, top], [left, bottom], [right, bottom]]) assert.ok(deep > knotAt(relief, Math.round(u * relief.columns), Math.round(v * relief.rows)), id);
        assert.ok(uv[0] >= -1e-9 && uv[2] <= 1 + 1e-9 && Math.abs(((x1 - x0) * HOLLOW.unit[0]) / ((foot - head) * HOLLOW.unit[1]) / (uv[2] - uv[0]) - 2) < 0.01, `${id}: its picture is cut, not squeezed`);
        for (const [other, { box }] of Object.entries(HOLLOW.doors)) if (other !== id && box[1] < foot && box[3] > head) assert.ok(Math.min(x1, box[2]) - Math.max(x0, box[0]) < 0.012, `${id} is seen through ${other}`);
    }
});

test('the near stones stand on the ledge before the opening: nearer than the ground at their feet, upright, and gone where the rock stands before them', () => {
    const relief = hollowRelief();
    for (const id of Object.keys(HOLLOW.doors)) {
        const { positions, uvs, colors } = heapBefore(HOLLOW, relief, id, 2, 3, 1);
        assert.equal(positions.length / 3, uvs.length / 2);
        assert.equal(positions.length / 3, colors.length / 4);
        for (let n = 0; n < positions.length / 3; n++) {
            const [u, v, away] = seenIn(positions.slice(3 * n, 3 * n + 3)), rock = farAt(relief, u, v);
            assert.ok(colors[4 * n] >= 0 && colors[4 * n] <= 1 && uvs[2 * n] >= -1e-6 && uvs[2 * n] <= 1 + 1e-6, id);
            if (rock < away - 26) assert.ok(colors[4 * n] < 1e-6, `${id}: a stone is seen through the rock before it`);
        }
    }
});

test('every opening that can be shut has a fall of rock of its own, painted, with stones behind its arch and some before it', () => {
    for (const id of Object.keys(HOLLOW.doors)) {
        if (['pantry', 'nest', 'sky'].includes(id)) { assert.ok(!STONES[id], `${id} is open from the start`); continue; }
        const { far, near } = lying(id, 1, [0, 1]);
        assert.ok(existsSync(new URL(`../public/art/base/shut-${id}.webp`, import.meta.url)) && far.length >= 8 && near.length >= 1, `${id}: ${far.length} stones, ${near.length} of them near`);
        for (const outline of far) assert.ok(outline.length >= 6 && outline.length % 2 === 0 && outline.every((one) => one >= 0 && one <= 1000), id);
    }
});

test('what has been cleared away is gone from the farthest on, and the near stones go last', () => {
    for (const id of ['cave-ice', 'cave-forest']) {
        const counts = [1, 0.75, 0.5, 0.25, 0.01, 0].map((left) => { const { far, near } = lying(id, left, [0, 1]); return [far.length, near.length]; });
        for (let i = 1; i < counts.length; i++) assert.ok(counts[i][0] < counts[i - 1][0] && counts[i][1] <= counts[i - 1][1], id);
        assert.equal(counts[2][1], counts[0][1], `${id}: half way every near stone still lies there`);
        assert.deepEqual(counts.slice(-2), [[1, 1], [0, 0]], id);
        assert.ok(lying(id, 1, [0.4, 0.6]).near.length < counts[0][1], `${id}: none lies beside the opening`);
    }
});

test('the stones that stay at the feet of an open arch leave the way free and lie where no dragon stands', () => {
    const [wide, high] = HOLLOW.unit;
    for (const [id, feet] of Object.entries(FEET)) for (const [group, middle, across] of feet) {
        const { box: [first, , last, bottom] } = HOLLOW.doors[id], { from: left = first, to: right = last } = LEDGES[id] ?? {}, ground = bottom + (LEDGES[id]?.out ?? LEDGE), stones = STONES[id].filter((one) => one.group === group);
        assert.ok(stones.length && stones.every(({ front }) => front), `${id}: ${group}`);
        assert.ok(middle < left + 0.4 * (right - left) || middle > right - 0.4 * (right - left), `${id}: ${group} lies in the way`);
        for (const place of [0, 1, 2, 3]) {
            const { at: [x, y, z], tall } = placeBefore(id, place), share = HOLLOW.away / (HOLLOW.away - z), u = 0.5 + (x * share) / wide, v = 0.5 - (y * share) / high, half = (0.3 * tall * share) / wide;
            assert.ok(Math.abs(u - middle) > half + 0.35 * across || v > ground + 0.012, `${id}, place ${place}: a dragon stands in the stones (${u.toFixed(3)}, ${v.toFixed(3)}; stones ${middle}, ${ground.toFixed(3)})`);
        }
    }
});

test('who lies down takes a nest that is free, everybody else keeps the place of its number', () => {
    const homes = [{ nest: {} }, { nest: {} }, { nest: null }, { nest: {} }, { nest: {} }, { nest: null }], who = (pose) => ({ look: { pose } });
    const places = (poses) => bedsFirst(poses.map(who), homes).map(([place]) => place);
    assert.deepEqual(places(['lie', 'lie', 'lie']), [0, 1, 3]);
    assert.deepEqual(places(['stand', 'sit', 'stand']), [0, 1, 2]);
    assert.deepEqual(places(['lie', 'lie', 'lie', 'lie', 'lie', 'lie']), [0, 1, 2, 3, 4, 5]);
});

test('nobody who stands before an opening hides the name of the cavern, and who stands behind its board stands on the painted ground', () => {
    const net = JSON.parse(readFileSync(new URL(`../public/art/deep/${HOLLOW.picture}.json`, import.meta.url))), relief = { ...net, far: unpackFar(net) }, [wide, high] = HOLLOW.unit;
    for (const [id, { board: [a, b] }] of Object.entries(HOLLOW_THINGS)) for (const place of HOLLOW.doors[id] ? [0, 1, 2, 3] : []) {
        const { at: [x, y, z], tall } = placeBefore(id, place), share = HOLLOW.away / (HOLLOW.away - z), u = 0.5 + (x * share) / wide, v = 0.5 - (y * share) / high, half = (0.37 * tall * share) / wide;
        const beside = u + half <= a[0] + 0.004 || u - half >= b[0] - 0.004, edge = a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (u - a[0]) / (b[0] - a[0])));
        assert.ok(beside || v <= edge, `${id}, place ${place}: feet at ${v.toFixed(3)}, board from ${edge.toFixed(3)} on`);
        if (!beside && z < HOLLOW.doors[id].at[2] - 20) assert.ok(Math.abs(placeOf(HOLLOW, u, v, farAt(relief, u, v))[2] - z) < 15, `${id}, place ${place} is not on the ground`);
    }
});

test('nobody before an opening stands in the rock; a visitor goes where a place is free, or where the opening is so wide that it is seen beside the three who live there', () => {
    const relief = hollowRelief(), [wide, high] = HOLLOW.unit, ids = Object.keys(HOLLOW.doors);
    assert.ok(ids.every((id) => hasRoom(id, 2)));
    assert.deepEqual(ids.filter((id) => hasRoom(id, 3) && id.startsWith('nest')), []);
    for (const [id, place] of ids.flatMap((one) => [0, 1, 2, ...(hasRoom(one, 3) ? [3] : [])].map((place) => [one, place]))) {
        const { at: [x, y, z], tall } = placeBefore(id, place), share = HOLLOW.away / (HOLLOW.away - z), spots = [-1, 0, 1].flatMap((i) => [0.35, 0.6, 0.85].map((j) => [0.5 + ((x + 0.3 * i * tall) * share) / wide, 0.5 - ((y + 0.85 * j * tall) * share) / high]));
        if (spots.some(([u]) => u < 0 || u > 1)) continue; // in a wing, whose rock is a net of its own
        assert.ok(spots.filter(([u, v]) => farAt(relief, u, v) < HOLLOW.away - z - 2).length <= 2, `${id}, place ${place}: in the rock`);
    }
});

test('every dragon before an opening is known where it is seen: the first in its middle, the others beside it', () => {
    const seen = hollowOn(360, 640);
    for (const id of Object.keys(HOLLOW.doors)) {
        const [first, second, third] = [0, 1, 2].map((place) => standsAt(seen, id, place)), { foot, tall } = seen.doors[id];
        assert.ok(Math.abs(first.x - foot.x) < 0.1 * tall && Math.abs(first.y - foot.y) < 0.1 * tall && first.tall < tall, id);
        assert.ok(second.x < first.x && third.x > first.x && third.tall < first.tall, id);
    }
});

test('a thought behind the name, the way out, the basket or the notice board is left out, one beside, above or below them is shown', () => {
    assert.deepEqual([[390, 10], [40, 20], [390, 60], [700, 10], [390, -60]].map(([x, y]) => isBehind(x, y, 780, 360)), [true, true, false, false, false]);
    assert.deepEqual([[755, 275], [40, 300], [390, 300], [755, 200]].map(([x, y]) => isBehind(x, y, 780, 360)), [true, true, false, false]);
});

test('a thought that would hang over what another dragon says is left out, one beside, above or below the words is shown', () => {
    const words = [60, 120, 300, 160];
    assert.deepEqual([[180, 110], [180, 150], [310, 130], [180, 75], [180, 165], [340, 130], [20, 130]].map(([x, y]) => isOnWords(x, y, words)), [true, true, true, false, false, false, false]);
});

test('a dragon in the kitchen asks for cooking only when cooking is among its wishes', () => {
    const { pantry } = PASTIMES, basket = { kind: 'basket' };
    assert.match(pastimeLine(pantry, [basket, { kind: 'game', id: 'pairs' }, { kind: 'game', id: 'kitchen' }]), /kochen/);
    assert.match(pastimeLine(pantry, [basket, { kind: 'game', id: 'tidy' }]), /auf/);
    assert.equal(pastimeLine(pantry, [basket, { kind: 'task' }]), pantry.says);
    assert.doesNotMatch(pantry.says, /kochen/);
    assert.equal(pastimeLine(PASTIMES.play, [basket]), PASTIMES.play.says);
});

test('every opening is joined to the cavern behind it, all round and no farther than its rim', () => {
    assert.deepEqual(Object.keys(FLOORS).sort(), Object.keys(HOLLOW.doors).sort());
    for (const [id, [left, top, right, bottom]] of Object.entries(FLOORS)) {
        const { box } = HOLLOW.doors[id], air = 0.021;
        assert.ok(existsSync(new URL(`../public/art/deep/things/way-in-${id}.webp`, import.meta.url)), id);
        assert.ok(left < box[0] && left > box[0] - air && right > box[2] && right < box[2] + air, `${id}: from side to side`);
        assert.ok(top < box[1] + air && bottom > box[3] - 0.03 && bottom < box[3] + air, `${id}: from the arch to the sill, ${top} to ${bottom}`);
    }
});

test('the ground that has run out of a cavern lies on the sill of its opening and nowhere else', () => {
    for (const [id, [left, top, right, bottom]] of Object.entries(SPILLS)) {
        const { box } = HOLLOW.doors[id], air = 0.01;
        assert.ok(existsSync(new URL(`../public/art/deep/things/spill-${id}.webp`, import.meta.url)), id);
        assert.ok(left > box[0] - air && right < box[2] + air, `${id}: beside its opening`);
        assert.ok(top > (box[1] + box[3]) / 2 && top < box[3] && bottom > box[3] && bottom < box[3] + 0.07, `${id}: ${top} to ${bottom}`);
    }
});

test('the light of a cavern hangs in its opening, before what is seen through it and behind all the rock', () => {
    for (const [id, { box: [left, top, right, bottom], high }] of Object.entries(HOLLOW.doors)) {
        const { positions, uvs, colors } = lampInside(HOLLOW, id, high * 1.5, 0.5), xs = [0, 3, 6, 9, 12, 15].map((n) => positions[n]), ys = xs.map((_, i) => positions[i * 3 + 1]), z = positions[2];
        assert.equal(positions.length / 3, uvs.length / 2, id);
        assert.deepEqual([...new Set(colors)], [0.5], id);
        const far = HOLLOW.away - z, u = 0.5 + (((Math.min(...xs) + Math.max(...xs)) / 2) * HOLLOW.away) / far / HOLLOW.unit[0], v = 0.5 - (((Math.min(...ys) + Math.max(...ys)) / 2) * HOLLOW.away) / far / HOLLOW.unit[1];
        assert.ok(u > left + (right - left) * 0.2 && u < right - (right - left) * 0.2, `${id}: ${u}`);
        assert.ok(Math.abs(v - (top + bottom) / 2) < 1e-6, id);
        const behind = vistaBehind(HOLLOW, id, 2).corners[0][2];
        assert.ok(z > behind && z < behind + 5, `${id}: ${z}, ${behind}`);
    }
});

test('whoever moves the picture of the cavern walks along it: in the middle all is where it was painted, far things lag behind beside it, near ones hurry ahead', () => {
    const seen = hollowOn(360, 780), look = firstLook(seen, 360, 780), walk = walkIn(seen, look, 360, 780), past = (x, z) => walkedPast(walk, look, look.x + x, look.y, z)[0];
    assert.ok(walk[0] > 0 && walk[0] <= 1 && walk[1] > 0 && walk[1] <= walk[0]);
    assert.equal(Math.abs(past(0, -300)), 0);
    assert.ok(past(100, -300) < 0 && past(-100, -300) > 0, 'what lies far back is seen nearer to the middle');
    assert.ok(past(100, 200) > 0, 'what stands before the wall farther from it');
    assert.equal(past(100, -900), past(100, -2000), 'what is seen through an opening does not leave it');
    const wide = hollowOn(1920, 1080), aside = (all, view, width, height) => (walkIn(all, view, width, height)[0] * width) / 2 / all.unit / view.zoom;
    assert.ok(aside(wide, firstLook(wide, 1920, 1080), 1920, 1080) <= 130.001 && aside(seen, look, 360, 780) <= 130.001, 'never so far that much more is seen than was painted');
});

test('a cell of the relief is cut along the edge of near rock, not through it', () => {
    const cut = (far) => trianglesOf((i, j) => far[j][i]).slice(0, 3).map(String);
    assert.deepEqual(cut([[1, 9], [1, 1]]), ['0,0', '0,1', '1,1'], 'the far corner is alone in its triangle');
    assert.deepEqual(cut([[9, 1], [1, 1]]), ['0,0', '0,1', '1,0']);
});

test('the painting of the cavern never ends inside the window, however far the eye walks along it, and with the phone tilted', () => {
    const net = hollowRelief(), { columns, rows, from, to } = net, TILTED = [30, 14]; // units: hollow.js, ASIDE and a little sway, ABOVE
    const most = (count, far) => Math.max(...Array.from({ length: count + 1 }, (_, i) => far(i))), back = (far) => 1 - HOLLOW.away / far;
    const edges = [most(rows, (r) => knotAt(net, from, r)), most(rows, (r) => knotAt(net, to, r)), most(to - from, (c) => knotAt(net, from + c, 0)), most(to - from, (c) => knotAt(net, from + c, rows))].map(back);
    for (const [w, h] of [[360, 640], [412, 915], [780, 360], [800, 1280], [1280, 800], [1920, 1080]]) for (const zoom of [1, 1.55, 2.2]) {
        const seen = hollowOn(w, h), px = seen.unit * zoom, walk = walkIn(seen, { zoom }, w, h), halves = [w / 2 / px, h / 2 / px];
        edges.forEach((share, i) => {
            const axis = i >> 1, hidden = [seen.sides, seen.sides, seen.above, seen.below][i];
            assert.ok((halves[axis] + hidden) * (1 - walk[axis] * share) - TILTED[axis] * share >= halves[axis], `${w}x${h}, ${zoom} times nearer: ${['left', 'right', 'upper', 'lower'][i]} edge`);
        });
    }
});
