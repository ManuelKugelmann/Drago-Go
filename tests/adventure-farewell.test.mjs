import test from 'node:test';
import assert from 'node:assert/strict';
import { FAREWELL, FIRE, GROWING, LAMP_SHAPE, SEAT, SETTLED, asideAt, dragonAside, fireAt, firelight, funkelAt, gazeAt, giftAt, lampAt, lampBeside, lampRoom, sparksAt, treeAside } from '../src/adventure/farewell.js';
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

test('the dragon makes room for the lantern, on free ground; where the void lay nothing is left to stand in the way', () => {
    assert.deepEqual([asideAt(0), asideAt(FAREWELL)], [0, 1]);
    assert.deepEqual([asideAt(SETTLED), gazeAt(SETTLED), gazeAt(SETTLED - 0.1) < 1, SETTLED < FAREWELL], [1, 1, true, true]); // from then on nothing that takes room moves any more
    const { rows } = FINALE, y = rows.findIndex((line) => line.includes('S')), shrine = { x: rows[y].indexOf('S'), y };
    assert.deepEqual([1, 2].map((down) => rows[y + down][shrine.x]), ['.', 'G']); // the way to the shrine: free ground, and the void, of which nothing is left by then
    for (const dragon of [{ x: shrine.x, y: y + 1 }, { x: shrine.x - 1, y }, { x: shrine.x + 1, y }]) {
        const way = dragonAside(dragon, shrine), at = { x: dragon.x + way.x, y: dragon.y + way.y };
        assert.ok(at.x !== shrine.x && '.,'.includes(rows[at.y][at.x]), `${at.x},${at.y}`);
    }
    // the trees in front part: none is left before the dragon and the shrine
    const trees = [...rows[y + 2]].flatMap((tile, x) => (tile === 'T' ? [x + treeAside({ x, y: y + 2 }, shrine).x] : []));
    assert.ok(trees.length > 4 && trees.every((x) => Math.abs(x - shrine.x) > 2), trees.join());
});

test('the great fire grows out of nothing in one go, never flares up, and burns as it is when all is told', () => {
    assert.ok(fireAt(0).every(({ high }) => high === 0));
    let before = fireAt(0);
    for (let s = 0; s <= FAREWELL + 1; s += 1 / 60) {
        const now = fireAt(s);
        now.forEach(({ at, high, lean }, n) => {
            assert.ok(Math.abs(high - before[n].high) < 0.05 && Math.abs(lean - before[n].lean) < 0.03, `it jumps after ${s.toFixed(2)} s`);
            assert.ok(high <= FIRE.high * 1.06 && Math.abs(at) + high * 0.26 < 0.6, 'it stays over the shrine, in the room adventure.js keeps free');
        });
        before = now;
    }
    assert.deepEqual(fireAt(FAREWELL), fireAt(FAREWELL + 5));
    assert.equal(Math.max(...fireAt(FAREWELL).map(({ high }) => high)), FIRE.high);
    const glow = { reach: 2.2, color: [1, 0.94, 0.72] };
    assert.deepEqual(firelight(glow, 0), glow);
    const late = firelight(glow, FAREWELL);
    assert.ok(late.reach > glow.reach && late.color[2] < glow.color[2] && late.color.every((part) => part > 0.5 && part <= 1));
});

test('the lantern waits beside the fire, never where the dragon stands', () => {
    const shrine = { x: 7, y: 1 };
    for (const x of [6, 7, 8]) {
        const goes = x + dragonAside({ x, y: 2 }, shrine).x, lamp = shrine.x + lampBeside({ x }, shrine).x;
        assert.ok(Math.abs(lamp - (goes + 0.5)) > 1, `dragon at ${x}`);
    }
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
