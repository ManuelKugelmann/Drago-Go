// Where the dragon's words hang in a wide window (src/adventure/bubble.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { bubblePlace, hangsAtDragon } from '../src/adventure/bubble.js';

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
