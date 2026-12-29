import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { QUESTS } from '../src/data/quests.js';
import { coloured, drawn, order } from '../src/quests/ink.js';
import { corners, piece, standing } from '../src/quests/page.js';
import { colourOf } from '../src/quests/rules.js';

const W = 40, H = 60;
const painting = Uint8ClampedArray.from({ length: W * H * 4 }, (_, i) => { const x = (i >> 2) % W; return i % 4 === 3 ? 255 : x < W / 2 ? 60 : 200; }); // dark at the left, bright at the right

test('every goal has a painting to be drawn in, and a thing in it', () => {
    for (const { id, picture, page } of QUESTS) {
        assert.ok(existsSync(`public/art/${page.place}.webp`), `${id}: ${page.place}`);
        assert.ok(picture === 'dragon' || existsSync(`public/art/${page.thing ?? picture}.webp`), id);
        const [x, foot, tall] = page.stands;
        assert.ok(x > 0.2 && x < 0.8 && foot > 0.7 && foot < 0.96 && tall > 0.1 && foot - tall > 0.15, `${id} stands inside its picture, below the lantern`);
    }
});

test('a drawing has a line where dark meets bright, and paper elsewhere', () => {
    const lines = drawn(painting, W, H), light = (x, y) => lines[(y * W + x) * 4];
    const row = Array.from({ length: W }, (_, x) => light(x, 30)), darkest = row.indexOf(Math.min(...row));
    assert.ok(Math.abs(darkest - W / 2) <= 3, `line at ${darkest}`);
    assert.ok(row[4] > 190 && row[W - 5] > 215, 'paper');
    assert.equal(lines[3], 255);
});

test('colours come from the foot upwards: none at 0, all at 1, more with every step', () => {
    const lines = drawn(painting, W, H), when = order(W, H), out = new Uint8ClampedArray(painting.length);
    const share = (much) => { coloured(out, lines, painting, when, much); let n = 0; for (let i = 0; i < when.length; i++) n += out[i * 4] === painting[i * 4] && out[i * 4 + 2] === painting[i * 4 + 2]; return n / when.length; };
    assert.deepEqual([...coloured(out, lines, painting, when, 0)], [...lines]);
    assert.deepEqual([...coloured(out, lines, painting, when, 1)], [...painting]);
    const steps = [0.1, 0.3, 0.5, 0.7, 0.88].map(share);
    steps.forEach((much, i) => assert.ok(!i || much > steps[i - 1] + 0.1, steps.join(' ')));
    coloured(out, lines, painting, when, 0.4);
    assert.equal(out[((H - 1) * W + 5) * 4], painting[((H - 1) * W + 5) * 4], 'the foot has its colour');
    assert.equal(out[5 * 4], lines[5 * 4], 'the top has none');
});

test('a goal that is not reached leaves a piece without colours', () => {
    assert.equal(colourOf({ count: 0, target: 10, done: false }), 0);
    assert.equal(colourOf({ count: 5, target: 10, done: false }), 0.5);
    assert.ok(colourOf({ count: 599, target: 600, done: false }) < 0.9);
    assert.equal(colourOf({ count: 1, target: 1, done: true }), 1);
});

test('the gaps between the pictures lean, and both sides of a gap lean alike', () => {
    for (const [wide, high] of [[120, 200], [200, 100]]) {
        const row = [0, 1, 2].map((which) => corners(which, 3, wide, high));
        for (const which of [0, 1]) {
            const right = row[which][2][0] - row[which][1][0], left = row[which + 1][3][0] - row[which + 1][0][0];
            assert.ok(Math.abs(right - left) < 1e-9 && right !== 0);
        }
        assert.ok(row[0][0][0] === 0 && row[0][3][0] === 0 && row[2][1][0] === 1 && row[2][2][0] === 1, 'upright at the ends');
    }
});

test('a picture shows a piece inside the painting that has its own form, and the thing stands in it whole', () => {
    for (const { page, id } of QUESTS) for (const [width, height] of [[240, 390], [420, 200], [130, 220]]) {
        const [x, y, w, h] = piece([768, 1344], width, height, page), [left, top, wide, high] = standing([300, 260], width, height, page.stands);
        assert.ok(x >= 0 && y >= 0 && x + w <= 768.01 && y + h <= 1344.01 && Math.abs(w / h - width / height) < 0.001, id);
        assert.ok(left >= -0.01 && top >= 0 && left + wide <= width + 0.01 && top + high <= height, `${id} ${width}x${height}`);
    }
});
