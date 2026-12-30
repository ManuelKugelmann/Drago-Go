// Digging along the finger (src/land/field.js, carve.js, contour.js): what the blade takes away, what stays, what is stored, and the outline of the hole.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createShovel } from '../src/land/carve.js';
import { cellAt, dugIn, isFree, isSoil as soil, validLand, withCell } from '../src/land/cells.js';
import { createClods } from '../src/land/clods.js';
import { outlines, roomIn } from '../src/land/contour.js';
import { NET, createField, openShare, read, written } from '../src/land/field.js';
import { afterDig, digPlan } from '../src/land/build.js';
import { withThing, walkerSees } from '../src/land/garden.js';
import { stands, wayInto, wayTo } from '../src/land/roam.js';
import { createStroke } from '../src/land/stroke.js';
import { groundOf, roomOf } from '../src/land/room.js';
import { chance, createGround } from '../src/land/ground.js';
import { DIG, LAND, PIECES } from '../src/data/land.js';

const SEED = 777, ground = createGround(SEED), clods = createClods(SEED), lawn = ground.lawnAt(0);
const field = createField({ ground, clods, soil }), shovel = createShovel({ field, ground, soil, seed: SEED }), fresh = () => validLand(null, SEED);
const cellsIn = ([ax, ay], [bx, by]) => { const all = []; for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) all.push([x, y]); return all; };
/** Drawn along a way in many steps, as a finger does, and lifted. */
const drawn = (land, way) => way.reduce((next, b, n) => shovel.stroke(next, way[Math.max(0, n - 1)], b), land);
const lifted = (land, way) => { const cut = drawn(land, way), takes = shovel.taken(cut, way); return { land: shovel.tidied(afterDig(ground, cut, digPlan(ground, cut, takes)), way), takes }; };
/** The first place from a column on where a box of so many cells holds nothing but earth and clay. */
function plain(wide, high, from = 6) {
    for (let x = from; x < from + 400; x++) {
        const top = Math.max(...Array.from({ length: wide }, (_, n) => ground.lawnAt(x + n))) + 1;
        if (cellsIn([x, top], [x + wide - 1, top + high - 1]).every(([u, v]) => ['earth', 'clay'].includes(cellAt(ground, fresh(), u, v).kind))) return [x, top];
    }
    throw new Error('no plain ground');
}

test('the points of a cell are written in sixteen signs, and more open is never written as less open', () => {
    const points = Float32Array.from({ length: 16 }, (_, n) => -DIG.far + (n * 2 * DIG.far) / 15), text = written(points);
    assert.equal(text.length, 16);
    read(text).forEach((far, n) => { assert.ok(Math.abs(far - points[n]) < 0.007, `${far} ${points[n]}`); assert.equal(far < 0, points[n] < 0); });
    assert.equal(written(read(text)), text, 'written again it is the same');
    for (let n = 0; n < 500; n++) { const [a, b] = [n / 250 - 1, (n + 1) / 250 - 1], [one, two] = [a, b].map((far) => read(written([far]))[0]); assert.ok(one <= two); }
});

test('without the shovel a hole has the shape of its clod: a land stored before looks as it did', () => {
    const [x, y] = plain(5, 5), old = validLand({ seed: SEED, cells: withCell(ground, fresh(), x + 2, y + 2, 'air').cells, hits: {} }, 1);
    for (const [u, v] of cellsIn([x, y], [x + 4, y + 4])) {
        assert.equal(dugIn(old, u, v), undefined);
        field.at(old, u, v).forEach((far, n) => {
            const [a, b] = clods.cellAt(u + NET[n][0], v + NET[n][1]);
            assert.equal(far < 0, a === x + 2 && b === y + 2, `${u},${v} point ${n}`);
        });
    }
    assert.ok(field.at(fresh(), x, y).every((far) => far === DIG.far), 'whole ground is whole');
});

test('a stroke makes the same hole from either end and in however many steps', () => {
    const [x, y] = plain(9, 5), a = [x + 1.6, y + 1.7], b = [x + 7.2, y + 3.1], steps = Array.from({ length: 24 }, (_, n) => [a[0] + ((b[0] - a[0]) * n) / 23, a[1] + ((b[1] - a[1]) * n) / 23]);
    const once = shovel.stroke(fresh(), a, b);
    assert.ok(Object.keys(once.dug).length);
    assert.deepEqual(shovel.stroke(fresh(), b, a), once);
    assert.deepEqual(drawn(fresh(), [a, b, a]), once, 'there and back');
    const slow = drawn(fresh(), steps);
    for (const [u, v] of cellsIn([x, y], [x + 8, y + 4])) field.at(slow, u, v).forEach((far, n) => assert.ok(Math.abs(far - field.at(once, u, v)[n]) < 0.013, `${u},${v}`)); // a step of what is stored
});

test('wherever a way is drawn, it can be gone afterwards: its cells hang together from end to end', () => {
    const [x, y] = plain(12, 8);
    for (let n = 0; n < 40; n++) {
        const at = (k, wide) => 1.2 + chance(5, n, k) * (wide - 2.4), way = [0, 1, 2].map((k) => [x + at(k * 2, 12), y + at(k * 2 + 1, 8)]), { land } = lifted(fresh(), way);
        const open = ([u, v]) => cellAt(ground, land, u, v).kind === 'air' && u >= x && v >= y, [first, last] = [way[0], way[2]].map(([u, v]) => cellsIn([Math.floor(u) - 1, Math.floor(v) - 1], [Math.floor(u) + 1, Math.floor(v) + 1]).filter(open));
        const been = new Set(first.map(String)), queue = [...first];
        for (const [u, v] of queue) for (const next of [[u + 1, v], [u - 1, v], [u, v + 1], [u, v - 1]]) if (open(next) && !been.has(String(next))) { been.add(String(next)); queue.push(next); }
        assert.ok(last.length && last.every((one) => been.has(String(one))), `way ${n}`);
    }
});

test('a tap into the middle of a cell takes that one; a cell is gone when more than half of it is, and not before the finger is lifted', () => {
    const [x, y] = plain(7, 7);
    for (const [u, v] of cellsIn([x + 1, y + 1], [x + 5, y + 5])) {
        const at = [u + 0.5, v + 0.5], cut = shovel.stroke(fresh(), at);
        assert.equal(cellAt(ground, cut, u, v).kind, cellAt(ground, fresh(), u, v).kind, 'the finger is still down');
        assert.deepEqual(shovel.taken(cut, [at]), [[u, v]]);
    }
    const edge = shovel.stroke(fresh(), [x + 3, y + 1.5], [x + 3, y + 4.5]);
    for (const [u, v] of shovel.taken(edge, [[x + 3, y + 1.5], [x + 3, y + 4.5]])) assert.ok(openShare(field.at(edge, u, v)) > 0.5);
});

test('only what the shovel cut through is stored, and a cell once taken is not taken again', () => {
    const [x, y] = plain(9, 9), way = [[x + 2, y + 2], [x + 7, y + 2], [x + 7, y + 3], [x + 2, y + 3], [x + 2, y + 4], [x + 7, y + 4], [x + 7, y + 5], [x + 2, y + 5]], { land, takes } = lifted(fresh(), way);
    assert.ok(takes.length >= 18, `${takes.length}`);
    assert.equal(dugIn(land, x + 4, y + 3), undefined, 'the middle of a cave has nothing to tell');
    assert.equal(dugIn(land, x + 4, y + 8), undefined, 'nor has whole ground');
    assert.deepEqual(shovel.taken(land, way), []);
    assert.deepEqual(validLand(JSON.parse(JSON.stringify(land)), 1), land, 'it is kept');
});

test('a lump, the deep rock and the ground that bears something keep their own edges', () => {
    let lump = null;
    for (let x = 8; !lump; x++) for (let y = lawn + 2; y < 14 && !lump; y++) lump = ground.lumpAt(x, y);
    const xs = lump.cells.map(([x]) => x), ys = lump.cells.map(([, y]) => y), middle = [(Math.min(...xs) + Math.max(...xs) + 1) / 2, (Math.min(...ys) + Math.max(...ys) + 1) / 2];
    const across = drawn(fresh(), [[Math.min(...xs) - 1, middle[1]], [Math.max(...xs) + 2, middle[1]]]), is = (x, y) => lump.cells.some(([u, v]) => u === x && v === y);
    let open = 0;
    for (const [x, y] of cellsIn([Math.min(...xs) - 2, Math.min(...ys) - 2], [Math.max(...xs) + 2, Math.max(...ys) + 2])) {
        field.at(across, x, y).forEach((far, n) => { open += far < 0; if (far < 0) assert.ok(!is(...clods.cellAt(x + NET[n][0], y + NET[n][1])), 'the lump is whole'); });
    }
    assert.ok(open > 10, 'the ground beside it is gone');
    const deep = drawn(fresh(), [[4, LAND.down], [9, LAND.down]]);
    for (const [x, y] of cellsIn([3, LAND.down - 2], [10, LAND.down + 1])) field.at(deep, x, y).forEach((far, n) => { if (far < 0) assert.notEqual(cellAt(ground, fresh(), ...clods.cellAt(x + NET[n][0], y + NET[n][1])).kind, 'deep'); });
    const bench = { kind: 'bench', x: 1, y: lawn - 1, look: 0 }, land = withThing(fresh(), bench), feet = groundOf(bench), under = drawn(land, [[feet[0][0], lawn + 0.6], [feet.at(-1)[0] + 1, lawn + 0.6]]);
    for (const [x, y] of feet) assert.ok(openShare(field.at(under, x, y)) < 0.35, 'the ground under a bench bears it');
    assert.deepEqual(shovel.taken(under, [[feet[0][0], lawn + 0.6], [feet.at(-1)[0] + 1, lawn + 0.6]]).filter(([x, y]) => feet.some(([u, v]) => u === x && v === y)), []);
});

test('what is set into a cut fills it, and what is taken out again leaves the clod', () => {
    const [x, y] = plain(5, 5), { land } = lifted(fresh(), [[x + 1.5, y + 2.2], [x + 3.5, y + 2.2]]), cut = cellsIn([x, y], [x + 4, y + 4]).find(([u, v]) => dugIn(land, u, v) && cellAt(ground, land, u, v).kind === 'air');
    assert.ok(cut);
    for (const kind of ['stone', 'earth', 'ladder']) assert.equal(dugIn(withCell(ground, land, ...cut, kind), ...cut), undefined, kind);
    assert.equal(dugIn(withCell(ground, withCell(ground, land, ...cut, 'stone'), ...cut, 'air'), ...cut), undefined);
    const { points: before } = { points: land.dug };
    withCell(ground, land, ...cut, 'stone');
    assert.equal(land.dug, before, 'the land before is left as it was');
});

test('a broken cut in the store does no harm', () => {
    const land = validLand({ seed: 1, dug: { 0: { '1,2': 'A'.repeat(16), '1,3': 'A', '1,4': 5, '1,5': '!'.repeat(16), '99,1': 'A'.repeat(16) }, x: { '1,1': 'A'.repeat(16) }, 2: null } }, 1);
    assert.deepEqual(land.dug, { 0: { '1,2': 'A'.repeat(16) } });
});

test('the outline of a hole is a closed ring round it; ground that stands in a hole has one the other way round', () => {
    const wide = 40, net = (far) => Float32Array.from({ length: wide * wide }, (_, n) => far(n % wide, Math.floor(n / wide)));
    const [ring, ...more] = outlines(net((x, y) => Math.hypot(x - 19.3, y - 20.1) - 11), wide, wide);
    assert.equal(more.length, 0);
    assert.ok(Math.abs(roomIn(ring) - Math.PI * 121) < 2);
    for (const [x, y] of ring) assert.ok(Math.abs(Math.hypot(x - 19.3, y - 20.1) - 11) < 0.05);
    const rooms = outlines(net((x, y) => Math.abs(Math.hypot(x - 19.5, y - 19.5) - 9) - 4), wide, wide).map(roomIn).sort((a, b) => a - b);
    assert.ok(rooms.length === 2 && Math.abs(rooms[0] + Math.PI * 25) < 2 && Math.abs(rooms[1] - Math.PI * 169) < 3, `${rooms}`);
    assert.equal(outlines(net(() => -1), wide, wide).length, 1, 'a hole over all of it is closed, too');
    assert.equal(outlines(net(() => 1), wide, wide).length, 0);
    const corners = outlines(net((x, y) => (x + y) % 2 - 0.5), wide, wide);
    assert.ok(corners.every((one) => one.length >= 4), 'open corners that touch');
});

const tools = { ground, field, shovel };
/** Drawn with the finger: set in at the first point, along the others, lifted. */
const byFinger = (land, way) => { const stroke = createStroke(tools, land); way.forEach(stroke.to); return { stroke, end: stroke.end(), ...stroke.lifted() }; };
const scooped = (land, ...cells) => { const stroke = createStroke(tools, land); cells.forEach(stroke.scoop); return stroke.lifted().land; };

test('a stroke shows its cut while the finger is down, and takes the cells when it is lifted', () => {
    const [x, y] = plain(9, 7), land = fresh(), stroke = createStroke(tools, land);
    stroke.to([x + 2, y + 3]);
    stroke.to([x + 6, y + 3.4]);
    assert.ok(dugIn(stroke.land(), x + 4, y + 2));
    assert.deepEqual(stroke.land().cells, land.cells, 'the finger is still down');
    const { land: next, plan } = stroke.lifted();
    assert.ok(plan.takes.length >= 4 && plan.takes.every(([u, v]) => cellAt(ground, next, u, v).kind === 'air'));
    assert.deepEqual(stroke.end(), [x + 6, y + 3.4]);
    assert.deepEqual(land, fresh(), 'the land before is left as it was');
});

test('what was built or stands under the finger comes away whole and gives its price back, beside its line it stays', () => {
    const [x, y] = plain(9, 7), under = [x + 4, y + 3], beside = [x + 4, y + 2], land = [under, beside].reduce((next, [u, v]) => withCell(ground, next, u, v, 'stone'), fresh());
    const { stroke, land: next, plan } = byFinger(land, [[x + 1.5, y + 3.5], [x + 7, y + 3.5]]);
    assert.deepEqual(stroke.met(), [under]);
    assert.equal(cellAt(ground, next, ...under).kind, 'air');
    assert.equal(cellAt(ground, next, ...beside).kind, 'stone');
    assert.deepEqual(plan.back.stone, PIECES.stone.price.stone);
});

/** How much room is over the floor at x where somebody stands on the line y, in cells: { floor, room }. */
function roomAt(land, x, y) {
    const floor = field.floorAt(land, x, y), open = (at) => field.at(land, Math.floor(x), Math.floor(at))[Math.floor((at - Math.floor(at)) * DIG.fine) * DIG.fine + 2] < 0;
    let top = floor - 0.4; // a steep floor is higher beside the point
    while (open(top) && floor - top < 6) top -= 0.05;
    return { floor, room: floor - top };
}

test('the dragon stands in a hole only where there is room for it over the floor that is drawn, and comes in where a room was dug', () => {
    const [x, y] = plain(16, 14);
    let came = 0;
    for (const tall of [2, 3]) for (let n = 0; n < 24; n++) {
        const pick = (salt) => chance(SEED, 300 + salt, n, tall), way = [[x + 2.5, y + 4 + pick(1) * 5], [x + 8, y + 4 + pick(2) * 5], [x + 13.5, y + 4 + pick(3) * 5]];
        const rows = n % 2 ? [0] : [0, 1.2, 2.4], land = rows.reduce((next, down) => byFinger(next, way.map(([u, v]) => [u, v + down])).land, fresh()), what = (u, v) => walkerSees(ground, land, u, v, field);
        for (let u = x + 1; u <= x + 14; u++) for (let v = y; v < y + 14; v++) {
            if (!stands(what, u, v, tall)) continue;
            const { floor, room } = roomAt(land, u + 0.5, v + 1);
            assert.ok(Math.abs(floor - (v + 1)) < 0.9, `way ${n}: ${u},${v} floor ${floor}`);
            assert.ok(room > tall - 0.3, `way ${n}: ${u},${v} room ${room} for ${tall}`);
        }
        const from = { x: x + 3, y: ground.lawnAt(x + 3) - 1 }, goes = wayInto(what, from, [way[2][0], way[2][1] + rows.at(-1)], tall), end = goes?.at(-1);
        if (end) assert.ok(stands(what, end.x, end.y, tall) && Math.hypot(end.x + 0.5 - way[2][0], end.y - way[2][1]) < 9);
        if (rows.length > 1 && end?.y >= y) came++;
    }
    assert.ok(came >= 20, `into ${came} of 24 rooms`);
});

test('at every step through a slanted way its feet are on the floor that is drawn, not over it and not in it', () => {
    const [x, y] = plain(16, 14);
    let steps = 0;
    for (const down of [0.25, 0.5, 0.75]) {
        const way = [[x + 1.5, y + 2.6], [x + 14.5, y + 2.6 + 13 * down * 0.6]], land = [0, 1.2, 2.4].reduce((next, lower) => byFinger(next, way.map(([u, v]) => [u, v + lower])).land, fresh()), what = (u, v) => walkerSees(ground, land, u, v, field);
        const from = Array.from({ length: 14 }, (_, v) => ({ x: x + 3, y: y + v })).find((at) => stands(what, at.x, at.y, 2));
        let at = from;
        for (const to of wayTo(what, from, x + 12, 2)) {
            for (let share = 0; !to.flies && share <= 1; share += 0.1) {
                const u = at.x + (to.x - at.x) * share + 0.5, line = at.y + (to.y - at.y) * share + 1, floor = field.floorAt(land, u, line);
                assert.ok(floor !== null && Math.abs(floor - line) < 1, `${down}: ${u},${line} floor ${floor}`);
                if (share && share < 1) steps++;
            }
            at = to;
        }
    }
    assert.ok(steps > 150, `${steps}`);
});

test('a piece that is built in the ground leaves no hole beside it', () => {
    const [x, y] = plain(7, 7), wall = cellsIn([x + 2, y + 1], [x + 3, y + 5]).reduce((next, [u, v]) => withCell(ground, next, u, v, 'stone'), fresh());
    for (const [u, v] of cellsIn([x, y], [x + 6, y + 6])) assert.ok(field.at(wall, u, v).every((far) => far > 0), `${u},${v}`);
});

test('whole ground has no floor to look for: feet on the lawn go by the lawn', () => {
    for (let x = -20; x < 20; x++) assert.equal(field.floorAt(fresh(), x + 0.5, ground.lawnAt(x)), null);
});

test('a tap takes earth, and what a blade has left of it; not the air over the lawn, not a cave that is open', () => {
    const [x, y] = plain(9, 7), cut = byFinger(fresh(), [[x + 2, y + 3], [x + 7, y + 3]]).land, rest = [];
    for (const [u, v] of cellsIn([x + 1, y], [x + 7, y + 6])) if (cellAt(ground, cut, u, v).kind === 'air' && openShare(field.at(cut, u, v)) < 1) rest.push([u, v]);
    assert.ok(rest.length, 'some ground is left in cells that are gone');
    for (const [u, v] of rest) assert.equal(openShare(field.at(scooped(cut, [u, v]), u, v)), 1);
    assert.equal(cellAt(ground, scooped(cut, [x + 4, y + 6]), x + 4, y + 6).kind, 'air');
    assert.equal(scooped(cut, [x + 4, ground.lawnAt(x + 4) - 1]), cut, 'air');
});

test('earth set back beside a cut fills it as far as its clod reaches', () => {
    const [x, y] = plain(9, 7), { land } = byFinger(fresh(), [[x + 1, y + 3], [x + 8, y + 3]]), at = [x + 4, y + 2], filled = shovel.fitted(withCell(ground, land, ...at, 'earth'), [at]);
    for (const [u, v] of cellsIn([x + 3, y + 1], [x + 5, y + 3])) field.at(filled, u, v).forEach((far, n) => {
        const [a, b] = clods.cellAt(u + NET[n][0], v + NET[n][1]);
        if (a === at[0] && b === at[1]) assert.ok(far > -0.013, `${u},${v} point ${n}: ${far}`);
    });
});

test('a way beside something built leaves no trace in its cell: taken away later, the cell is as open as any other', () => {
    const [x, y] = plain(9, 9), at = [x + 4, y + 4], what = (land) => walkerSees(ground, land, ...at, field);
    for (const beside of [[[x + 5.4, y + 1.5], [x + 5.4, y + 7]], [[x + 1.5, y + 3.2], [x + 7.5, y + 3.2]], [[x + 2, y + 6.5], [x + 7, y + 5.4]]]) for (const piece of ['stone', 'plank', 'thatch', 'ladder']) {
        const wall = withCell(ground, fresh(), ...at, piece), passed = byFinger(wall, beside).land;
        assert.equal(cellAt(ground, passed, ...at).kind, piece);
        if (piece !== 'ladder') assert.equal(dugIn(passed, ...at), undefined);
        const away = scooped(passed, at), plainly = scooped(wall, at);
        assert.equal(what(away), 'air', piece);
        assert.ok(openShare(field.at(away, ...at)) >= openShare(field.at(plainly, ...at)), `${piece}: ${openShare(field.at(away, ...at))}`);
        for (const [u, v] of cellsIn([x + 3, y + 3], [x + 5, y + 5])) field.at(away, u, v).forEach((far, n) => { // nothing is left of its clod in the cells beside it
            const [a, b] = clods.cellAt(u + NET[n][0], v + NET[n][1]);
            if (a === at[0] && b === at[1]) assert.ok(far < 0.013, `${piece} ${u},${v} point ${n}: ${far}`);
        });
    }
});

test('a way beside a garden thing: the cells it stands in are as open as before, also when it is taken away', () => {
    const [x, y] = plain(12, 9), cave = scooped(fresh(), ...cellsIn([x + 3, y + 3], [x + 8, y + 5])), thing = { kind: 'bench', x: x + 5, y: y + 5, look: 0 }, land = withThing(cave, thing), room = roomOf(thing);
    assert.ok(room.length && room.every(([u, v]) => isFree(cellAt(ground, land, u, v))), 'it stands in the cave');
    const passed = byFinger(land, [[x + 1.5, y + 2.6], [x + 10.5, y + 2.6]]).land, away = byFinger(passed, [[room[0][0] + 0.5, room[0][1] + 0.5]]).land;
    assert.equal(passed.things.length, 1);
    assert.equal(away.things.length, 0);
    for (const next of [passed, away]) for (const [u, v] of room) assert.ok(openShare(field.at(next, u, v)) >= openShare(field.at(land, u, v)), `${u},${v}`);
    for (const [u, v] of room) assert.equal(walkerSees(ground, away, u, v, field), 'air');
});

test('several cells at once, as the keys take them, are gone whole, whatever the blade had left in them', () => {
    const [x, y] = plain(9, 9), cut = byFinger(fresh(), [[x + 1, y + 3], [x + 8, y + 4]]).land, cells = cellsIn([x + 2, y + 2], [x + 6, y + 5]), next = scooped(cut, ...cells);
    for (const [u, v] of cells) { assert.equal(cellAt(ground, next, u, v).kind, 'air'); assert.equal(openShare(field.at(next, u, v)), 1); }
});
