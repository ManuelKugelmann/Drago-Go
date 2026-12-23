import test from 'node:test';
import assert from 'node:assert/strict';
import { FAREWELL, GROWING, SEAT, asideAt, dragonAside, funkelAt, giftAt, guardianAside, lampAt, sparksAt, treeAside } from '../src/adventure/farewell.js';
import { FINALE } from '../src/data/islands.js';

test('Funkel starts on the shrine, goes up in one smooth way and stays in the sky, still in the picture', () => {
    const { right, up, size, turn } = funkelAt(0);
    assert.ok(Math.abs(right) + Math.abs(up) + Math.abs(turn) < 1e-9 && size === 1);
    const row = FINALE.rows.findIndex((line) => line.includes('S'));
    let before = funkelAt(0);
    for (let s = 0; s <= FAREWELL + 1; s += 1 / 60) {
        const at = funkelAt(s);
        assert.ok(Math.hypot(at.right - before.right, at.up - before.up) < 0.12, `it jumps after ${s.toFixed(2)} s`);
        assert.ok(row + SEAT - at.up - 0.2 * at.size > 0, `above the picture after ${s.toFixed(2)} s`);
        assert.ok(sparksAt(s).every(({ light }) => light >= 0 && light <= 1));
        before = at;
    }
    assert.ok(before.up > 0.5 && before.right > 1);
    assert.deepEqual(funkelAt(FAREWELL), funkelAt(FAREWELL + 5));
    assert.equal(sparksAt(FAREWELL).length, 0);
});

test('dragon and guardian make room for the lantern, on free ground and each on its own side', () => {
    assert.deepEqual([asideAt(0), asideAt(FAREWELL)], [0, 1]);
    const { rows } = FINALE, y = rows.findIndex((line) => line.includes('S')), shrine = { x: rows[y].indexOf('S'), y };
    const guardian = { x: shrine.x, y: shrine.y + 2 };
    assert.equal(rows[guardian.y][guardian.x], 'G');
    for (const dragon of [{ x: shrine.x, y: y + 1 }, { x: shrine.x - 1, y }, { x: shrine.x + 1, y }]) {
        const [mine, its] = [[dragon, dragonAside(dragon, shrine)], [guardian, guardianAside(guardian, shrine, dragon)]].map(([who, way]) => ({ x: who.x + way.x, y: who.y + way.y }));
        for (const at of [mine, its]) assert.ok(at.x !== shrine.x && '.,'.includes(rows[at.y][at.x]), `${at.x},${at.y}`);
        assert.notEqual(mine.x, its.x);
    }
    assert.deepEqual(guardianAside({ x: shrine.x, y: 9 }, shrine, shrine), { x: 0, y: 0 });
    // the trees in front part: none is left before the dragon, the shrine and the guardian
    const trees = [...rows[y + 2]].flatMap((tile, x) => (tile === 'T' ? [x + treeAside({ x, y: y + 2 }, shrine).x] : []));
    assert.ok(trees.length > 4 && trees.every((x) => Math.abs(x - shrine.x) > 2), trees.join());
});

test('the lantern stands when Funkel has left the shrine, and grows once', () => {
    assert.equal(lampAt(0.9), 0);
    assert.equal(lampAt(FAREWELL), 1);
    assert.deepEqual([giftAt(0), giftAt(GROWING), giftAt(9)], [0, 1, 1]);
});
