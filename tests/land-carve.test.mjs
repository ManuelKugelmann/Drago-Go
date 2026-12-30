// Digging along the finger (src/land/field.js, carve.js, contour.js): what the blade takes away, what stays, what is stored, and the outline of the hole.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createShovel } from '../src/land/carve.js';
import { cellAt, dugIn, isGround, validLand, withCell } from '../src/land/cells.js';
import { createClods } from '../src/land/clods.js';
import { outlines, roomIn } from '../src/land/contour.js';
import { NET, createField, openShare, read, written } from '../src/land/field.js';
import { afterDig, digPlan } from '../src/land/build.js';
import { withThing } from '../src/land/garden.js';
import { groundOf } from '../src/land/room.js';
import { chance, createGround } from '../src/land/ground.js';
import { DIG, LAND, PIECES } from '../src/data/land.js';

const SEED = 777, ground = createGround(SEED), clods = createClods(SEED), lawn = ground.lawnAt(0);
const soil = (cell) => isGround(cell) && (!PIECES[cell.kind] || cell.kind === 'earth');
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
