import assert from 'node:assert/strict';
import { test } from 'node:test';
import { angle, bend, breakage, fallen, pieceOf, shellAt, shellNet } from '../src/hatch/egg-form.js';

const SEEDS = Array.from({ length: 12 }, (_, i) => i * 7919 + 3), long = (a) => Math.hypot(...a);

test('the egg stands on its thick end and is wider below than above', () => {
    assert.deepEqual(shellAt([0, -1, 0]).at.map((value) => Math.round(value * 1e4) / 1e4), [0, 0, 0]);
    assert.equal(shellAt([0, 1, 0]).at[1], 1);
    const wide = (y) => long([shellAt([Math.sqrt(1 - y * y), y, 0]).at[0]]);
    assert.ok(wide(-0.4) > wide(0.4));
    for (let i = 0; i < 40; i++) {
        const polar = (i / 39) * Math.PI, { looks, at } = shellAt([Math.sin(polar), Math.cos(polar), 0]), next = shellAt([Math.sin(polar + 1e-4), Math.cos(polar + 1e-4), 0]).at;
        assert.ok(Math.abs(long(looks) - 1) < 1e-9);
        if (i && i < 39) assert.ok(Math.abs((next[0] - at[0]) * looks[0] + (next[1] - at[1]) * looks[1]) < 1e-7, 'it looks straight out');
    }
});

test('it breaks into pieces of every size, each egg in its own way; the hole is first, before the child, and the lower half stays', () => {
    const ways = new Set();
    for (const seed of SEEDS) {
        const { pip, pieces, phases } = breakage(seed), loose = pieces.filter((one) => one.loose), sizes = new Array(pieces.length).fill(0);
        ways.add(pieces.map(({ middle }) => middle[0].toFixed(3)).join());
        assert.ok(pieces.length <= 28 && loose.length >= 9 && pieces.length - loose.length >= 5, `${pieces.length}, ${loose.length} fall`);
        assert.ok(pip[2] > 0.6 && pip[1] > 0.3 && angle(pieces[0].middle, pip) < 1e-6, 'the hole');
        assert.ok(pieces.every((one, i) => one.loose === i < loose.length));
        for (let i = 0; i < 4000; i++) { const y = 1 - (2 * (i + 0.5)) / 4000, flat = Math.sqrt(1 - y * y), turn = i * 2.39996; sizes[pieceOf(bend([flat * Math.cos(turn), y, flat * Math.sin(turn)], phases), pieces).piece] += 1 / 4000; }
        assert.ok(sizes[0] < 0.02 && Math.max(...sizes) > 4 * sizes[0], 'a small hole among large pieces');
        const falls = loose.reduce((sum, _, i) => sum + sizes[i], 0);
        assert.ok(falls > 0.28 && falls < 0.62, `so much falls: ${falls.toFixed(2)}`);
    }
    assert.equal(ways.size, SEEDS.length);
});

test('every triangle is there for each piece it has a part in', () => {
    const broken = breakage(5), net = shellNet(broken), loose = broken.pieces.filter((one) => one.loose).length, triangles = net.piece.length / 3, at = (list, i) => [...list.slice(i * 3, i * 3 + 3)];
    assert.ok(triangles < 20000, `${triangles}`);
    const have = new Map();
    for (let i = 0; i < net.piece.length; i++) { const key = at(net.at, i).map((value) => value.toFixed(4)).join(); if (!have.has(key)) have.set(key, { bent: at(net.bent, i), of: new Set() }); have.get(key).of.add(net.piece[i]); }
    for (const { bent, of } of have.values()) { const { piece } = pieceOf(bent, broken.pieces); assert.ok(of.has(piece < loose ? piece : -1)); }
});

test('a piece comes off without a jump, falls outward and stays lying beside the egg', () => {
    for (const seed of SEEDS) for (const one of breakage(seed).pieces.filter((piece) => piece.loose)) {
        const start = fallen(one, 0), lies = fallen(one, 5), later = fallen(one, 9), { at } = shellAt(one.middle);
        assert.ok(long(start.off) < 1e-9 && Math.abs(start.turn[3] - 1) < 1e-9);
        assert.deepEqual(lies, later);
        assert.ok(at[1] + lies.off[1] > 0 && at[1] + lies.off[1] < 0.08);
        assert.ok(Math.hypot(at[0] + lies.off[0], at[2] + lies.off[2]) < 0.95, 'in the nest');
        assert.ok(Math.abs(long(lies.turn) - 1) < 1e-9);
    }
});
