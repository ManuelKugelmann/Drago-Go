import test from 'node:test';
import assert from 'node:assert/strict';
import { around, balloon, mouthAt, notches, outline, thought, towards } from '../src/kit/balloon.js';
import { sideFaced } from '../src/dragons/painted/motion.js';

test('the outline keeps to its box, a hand\'s breadth uneven', () => {
    for (const [wide, high] of [[300, 80], [140, 120], [60, 40]]) for (const [x, y] of outline(wide, high)) assert.ok(x > -2 && x < wide + 2 && y > -2 && y < high + 2);
});

test('the tail points at the mouth from every side and never reaches it', () => {
    for (const mouth of [[150, 200], [400, 40], [-90, 30], [120, -80], [330, 150]]) {
        const { root, tip } = towards(300, 80, mouth), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
        assert.ok(root[0] > 0 && root[0] < 300 && root[1] > 0 && root[1] < 80, 'it leaves the balloon');
        assert.ok(far(tip, mouth) < far(root, mouth), 'towards the mouth');
        assert.ok(far(tip, mouth) > 4, 'not onto the face');
        assert.ok(tip[0] < 0 || tip[0] > 300 || tip[1] < 0 || tip[1] > 80, 'it is seen outside the balloon');
    }
});

test('no tail without a mouth, or where the mouth is close by', () => {
    assert.equal(towards(300, 80, [150, 84]), null);
    assert.equal(towards(300, 80, [150, 40]), null);
    assert.ok(balloon(300, 80, { mouth: [150, 200] }).length > balloon(300, 80).length);
    assert.ok(!/NaN|undefined/.test(balloon(1, 1, { mouth: [0, 90] }) + balloon(300, 80)));
});

/** Lines of these widths, one below the other, in the middle of a box or somewhere else in it. */
const written = (widths, x, y, high = 22) => widths.map((wide, i) => [x - wide / 2, y + i * high, x + wide / 2, y + i * high + high]);

test('a balloon has its words in the middle, with air on all sides, wherever they stand in their box', () => {
    for (const [widths, x, y, wide, high] of [[[150], 100, 20, 300, 90], [[120, 190, 90], 160, 14, 320, 100], [[60], 40, 60, 260, 120], [[240, 250], 150, 20, 300, 86]]) {
        const lines = written(widths, x, y), round = around(lines, wide, high), low = lines.at(-1)[3];
        assert.ok(Math.abs(round.x + round.wide / 2 - x) < 1e-6 && Math.abs(round.y + round.high / 2 - (y + low) / 2) < 1e-6, 'in the middle');
        const inside = ([u, v]) => Math.abs((u - x) / (round.wide / 2)) ** round.full + Math.abs((v - (y + low) / 2) / (round.high / 2)) ** round.full;
        for (const [left, top, right, bottom] of lines) for (const corner of [[left, top], [right, top], [left, bottom], [right, bottom]]) assert.ok(inside(corner) < 1, `${widths}: ${corner} on the ink`);
        assert.ok(round.wide <= wide + 6 && round.high <= high + 6, `${widths}: ${JSON.stringify(round)}`);
    }
});

test('a balloon is as round as its box lets it be, and never smaller than its words', () => {
    assert.ok(around(written([150], 150, 40), 300, 100).full < around(written([270, 270, 270], 150, 12), 300, 90).full);
    const { wide, high } = around(written([300, 300], 150, 0), 300, 44);
    assert.ok(wide > 300 && high > 44);
    assert.deepEqual(around([], 200, 60), { x: 0, y: 0, wide: 200, high: 60, full: 3.6 });
});

test('only the paper of a balloon is marked as paper, so that the child\'s own can be warm (speaks.css)', () => {
    const drawn = balloon(120, 60, { mouth: [60, 130] });
    assert.equal(drawn.match(/class="paper"/g).length, 2, 'the balloon and its tail');
    assert.ok(!/class="paper"[^>]*stroke/.test(drawn));
});

test('the cloud of a thought goes once round its box, has room for one mark and for three, and its bubbles hang under it', () => {
    for (const [wide, high] of [[37, 35], [60, 35], [83, 35]]) {
        const at = notches(wide, high), turned = at.map(([x, y]) => Math.atan2(y - high / 2, x - wide / 2)), ways = turned.map((way, i) => (turned[(i + 1) % turned.length] - way + Math.PI * 2) % (Math.PI * 2));
        assert.ok(at.length >= 7);
        assert.ok(Math.abs(ways.reduce((sum, way) => sum + way, 0) - Math.PI * 2) < 1e-6 && Math.max(...ways) < 1.4, 'once round, no notch over another one');
        for (const [x, y] of at) assert.ok(Math.abs(x - wide / 2) > wide / 2 - 8 || Math.abs(y - high / 2) > high / 2 - 7, `${wide}: a notch at ${x}, ${y} lies on a mark`);
        const drawn = thought(wide, high);
        assert.ok(!/NaN|undefined/.test(drawn));
        assert.equal(drawn.match(/class="paper"/g).length, 3, 'the cloud and two bubbles');
    }
});

test('the mouth of a small dragon is lower than that of a grown one', () => {
    // the middle and the size of its head as the live picture tells them, by growth: how tall it is beside a grown one -> [x, y, size]
    for (const [tall, [x, y, size]] of [[0.68, [0.55, 0.48, 0.17]], [0.85, [0.56, 0.38, 0.22]], [1, [0.57, 0.28, 0.26]]]) {
        const [mouthX, mouthY] = mouthAt(tall);
        assert.ok(mouthX > x && mouthX < x + size / 2, `${tall}: ${mouthX}`);
        assert.ok(mouthY > y && mouthY < y + size, `${tall}: ${mouthY}`);
        assert.ok(Math.abs(mouthAt(tall, -1)[0] - (1 - mouthX)) < 1e-9 && mouthAt(tall, -1)[1] === mouthY, 'one that looks to the left has it on the other side');
        assert.equal(mouthAt(tall, 0)[0], 0.5);
    }
});

test('the side a dragon looks to', () => {
    for (const [facing, side] of [[undefined, 1], ['right', 1], ['frontRight', 1], ['left', -1], ['frontLeft', -1], ['backLeft', -1], ['front', 0], ['back', 0]]) assert.equal(sideFaced({ facing }), side, facing);
});
