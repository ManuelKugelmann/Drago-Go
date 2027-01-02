// Where the dragon's words hang in a wide window (src/adventure/bubble.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { bubblePlace, cornerFor, hangsAtDragon, liesInCorner, mouthFrom } from '../src/adventure/bubble.js';

const window = { width: 1180, height: 800 }, bubble = { width: 560, height: 120, words: 430 }, head = 64;
const place = (x, y, lift = 150) => bubblePlace({ at: { x, y, unit: 100 }, window, bubble, head, lift });

test('the words hang over the head of the dragon, their middle over it, and the tip points down at it', () => {
    const { left, top, over, tip } = place(600, 500);
    assert.equal(over, true);
    assert.equal(left + bubble.words / 2, 600);
    assert.ok(top + bubble.height <= 500 - 150, 'its lower edge is over the head');
    assert.ok(500 - 150 - (top + bubble.height) < 16, 'and near to it');
    assert.equal(left + tip, 600, 'the tip is over the dragon');
});

test('they stay in the window wherever the dragon stands, and under the signs', () => {
    for (const x of [-300, 0, 40, 590, 1140, 1180, 1500]) for (const y of [-200, 0, 100, 250, 400, 790, 1200]) {
        const { left, top, tip } = place(x, y);
        assert.ok(left >= 12 && left + bubble.width <= window.width - 12, `across at ${x} ${y}`);
        assert.ok(top >= head && top + bubble.height <= window.height - 12, `down at ${x} ${y}: ${top}`);
        assert.ok(tip >= 32 && tip <= bubble.words - 32, 'the tip keeps clear of the corners and of the button');
    }
});

test('a dragon near the upper edge has them under its feet, never on itself', () => {
    const { top, over } = place(600, 250);
    assert.equal(over, false);
    assert.ok(top >= 250 + 45, 'under its feet');
    assert.equal(place(600, 64 + 120 + 9 + 150).over, true, 'as soon as there is room above, they are above');
});

test('what the dragon carries lifts them higher', () => {
    assert.ok(place(600, 600, 200).top < place(600, 600, 150).top);
});

test('they hang at the dragon in windows wider than high, but not on a phone held sideways or upright', () => {
    for (const [width, height] of [[1180, 800], [1920, 1000], [1024, 600], [1280, 720]]) assert.equal(hangsAtDragon(width, height), true, `${width}x${height}`);
    for (const [width, height] of [[390, 780], [800, 1180], [780, 360], [915, 412], [568, 320], [700, 700]]) assert.equal(hangsAtDragon(width, height), false, `${width}x${height}`);
});

test('few words hang on the side of the dragon where many words hung before', () => {
    const few = { ...bubble, height: 60 }, at = { x: 600, y: 64 + 60 + 9 + 150 + 5, unit: 100 };
    assert.equal(bubblePlace({ at, window, bubble: few, head, lift: 150 }).over, true);
    assert.equal(bubblePlace({ at, window, bubble: { ...few, tall: 120 }, head, lift: 150 }).over, false);
});

test('on a walk the words stay on their side of the dragon while the room above changes a little', () => {
    const at = (y) => ({ x: 600, y, unit: 100 }), edge = 64 + 120 + 9 + 150;
    assert.equal(bubblePlace({ at: at(edge + 30), window, bubble, head, lift: 150, was: false }).over, false, 'a little room is not enough to come up');
    assert.equal(bubblePlace({ at: at(edge + 30), window, bubble, head, lift: 150, was: true }).over, true, 'but enough to stay up');
    assert.equal(bubblePlace({ at: at(edge + 90), window, bubble, head, lift: 150, was: false }).over, true);
    assert.equal(bubblePlace({ at: at(edge - 1), window, bubble, head, lift: 150, was: true }).over, false, 'no room at all: under the feet');
});

// A phone held sideways, 780 x 360: the words are 320 px wide and lie 12 px from the lower edge, in either corner.
const corners = { left: { left: 12, top: 288, right: 332, bottom: 348 }, right: { left: 448, top: 288, right: 768, bottom: 348 } };
const thing = (x, y) => ({ x, y, unit: 40 });

test('on a phone held sideways the words lie in a lower corner, in no other window', () => {
    assert.equal(liesInCorner(780, 360), true);
    assert.equal(liesInCorner(568, 320), true);
    assert.equal(liesInCorner(411, 750), false);
    assert.equal(liesInCorner(1180, 800), false);
    assert.ok(![[780, 360], [568, 320], [411, 750], [1180, 800]].some(([width, height]) => liesInCorner(width, height) && hangsAtDragon(width, height)), 'never both ways at once');
});

test('the tail of words in a corner aims at the mouth of the dragon, over or beside them, and never down over the button', () => {
    const words = { left: 448, top: 230, height: 60 }, from = (x, y) => mouthFrom(thing(x, y), words);
    assert.deepEqual(from(600, 182), [152, -80], 'over them');
    assert.deepEqual(from(200, 282), [-248, 20], 'beside them, as high as its mouth is');
    assert.deepEqual(from(200, 900), [-248, 30], 'not in the window yet: to its side');
});

test('the words take the right corner, at the thumb, while nothing of the picture lies there', () => {
    assert.equal(cornerFor(corners, []), 'right');
    assert.equal(cornerFor(corners, [thing(390, 180), thing(100, 100)]), 'right');
    assert.equal(cornerFor(corners, [thing(100, 320)]), 'right', 'something in the left corner only');
});

test('with the shrine in the right corner they take the left one', () => {
    assert.equal(cornerFor(corners, [thing(390, 180), thing(600, 310)]), 'left');
    assert.equal(cornerFor(corners, [thing(600, 290)]), 'left', 'its foot reaches under the words');
    assert.equal(cornerFor(corners, [thing(600, 240)]), 'right', 'a thing that ends above the words is not under them');
});

test('with both corners taken they take the one with less under them', () => {
    assert.equal(cornerFor(corners, [thing(600, 310), thing(650, 320), thing(100, 320)]), 'left', 'one thing against two');
    assert.equal(cornerFor(corners, [thing(600, 320), thing(20, 320)]), 'left', 'a thing half out of the left corner against a whole one');
    assert.equal(cornerFor(corners, [thing(600, 320), thing(172, 320)]), 'right', 'as much under them on both sides: at the thumb');
});

test('words that follow others keep their corner unless the other one has fewer things under it', () => {
    const both = [thing(600, 320), thing(20, 320)];
    assert.equal(cornerFor(corners, both, 'right'), 'right', 'less of a thing at the left is no reason to go over');
    assert.equal(cornerFor(corners, both, 'left'), 'left');
    assert.equal(cornerFor(corners, [], 'left'), 'left', 'nothing under them on either side: they stay');
    assert.equal(cornerFor(corners, [thing(100, 320)], 'left'), 'right', 'something has come under them: over to the free corner');
    assert.equal(cornerFor(corners, [thing(600, 320)], 'right'), 'left');
});

test('a thing that only just reaches under the words does not count', () => {
    assert.equal(cornerFor(corners, [thing(600, 275)]), 'right', '3 px of its foot');
    assert.equal(cornerFor(corners, [thing(430, 320)]), 'right', '6 px of its side');
    assert.equal(cornerFor(corners, [thing(600, 285)]), 'left', 'a third of a tile');
});
