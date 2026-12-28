import test from 'node:test';
import assert from 'node:assert/strict';
import { FAREWELL, GROWING, LAMP_SHAPE, SEAT, SETTLED, asideAt, dragonAside, funkelAt, gazeAt, giftAt, guardianAside, lampAt, lampRoom, sparksAt, treeAside } from '../src/adventure/farewell.js';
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
    assert.deepEqual([asideAt(SETTLED), gazeAt(SETTLED), gazeAt(SETTLED - 0.1) < 1, SETTLED < FAREWELL], [1, 1, true, true]); // from then on nothing that takes room moves any more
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

// The large lantern: the windows of a phone held upright, of a small one, and of one held sideways, with the words,
// the dragon and the shrine where they stand there.
const WINDOWS = {
    upright: [{ width: 390, height: 780, top: 64 }, [{ left: 12, top: 643, right: 378, bottom: 768 }, { left: 110, top: 262, right: 190, bottom: 342 }, { left: 170, top: 280, right: 240, bottom: 340 }]],
    small: [{ width: 246, height: 437, top: 64 }, [{ left: 8, top: 286, right: 238, bottom: 429 }, { left: 50, top: 160, right: 110, bottom: 240 }, { left: 100, top: 180, right: 170, bottom: 235 }]],
    sideways: [{ width: 568, height: 320, top: 64 }, [{ left: 306, top: 142, right: 556, bottom: 308 }, { left: 170, top: 170, right: 250, bottom: 262 }, { left: 250, top: 190, right: 320, bottom: 250 }]],
};
const hung = ([picture, blocks]) => lampRoom(picture, blocks, { most: Math.min(150, picture.height * 0.6), wish: { x: picture.width / 2, y: picture.height * 0.6 } });

test('the large lantern hangs where nothing is: clear of the words, the dragon and the shrine, inside the picture, below the name', () => {
    for (const [name, [picture, blocks]] of Object.entries(WINDOWS)) {
        const lamp = hung([picture, blocks]);
        assert.ok(lamp, name);
        const box = { left: lamp.x - (lamp.high * LAMP_SHAPE) / 2, right: lamp.x + (lamp.high * LAMP_SHAPE) / 2, top: lamp.y - lamp.high / 2, bottom: lamp.y + lamp.high / 2 };
        assert.ok(box.left >= 0 && box.right <= picture.width && box.top >= picture.top && box.bottom <= picture.height, `${name}: inside`);
        for (const block of blocks) assert.ok(block.left >= box.right || block.right <= box.left || block.top >= box.bottom || block.bottom <= box.top, `${name}: clear of ${JSON.stringify(block)}`);
        assert.ok(lamp.high >= 60, `${name}: large enough to be the prize, ${lamp.high}`);
    }
});

test('the lantern: under the dragon where a phone is held upright, beside the words where it is held sideways; never larger than asked', () => {
    const upright = hung(WINDOWS.upright), sideways = hung(WINDOWS.sideways);
    assert.ok(upright.y > 342 && upright.y < 643 && Math.abs(upright.x - 195) < 1 && upright.high === 150);
    assert.ok(sideways.x < 306 - (sideways.high * LAMP_SHAPE) / 2);
});

test('the lantern: where words cover the whole picture there is no place for it', () => {
    assert.equal(lampRoom({ width: 200, height: 300, top: 64 }, [{ left: 0, top: 0, right: 200, bottom: 300 }], { most: 100, wish: { x: 100, y: 150 } }), null);
});
