// A picture moved by hand: what one finger and two do with it, and when it glides on.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const frames = [];
globalThis.window ??= { addEventListener() {}, removeEventListener() {} };
globalThis.requestAnimationFrame = (work) => frames.push(work);
globalThis.cancelAnimationFrame = () => { frames.length = 0; };
const { gripPicture } = await import('../src/kit/grip.js');

/** A picture that only counts: how far it was moved and how many times nearer it came. */
function picture(options) {
    const hears = {}, state = { way: [0, 0], nearer: 1, speed: null };
    const node = { addEventListener: (type, work) => { hears[type] = work; }, getBoundingClientRect: () => ({ left: 0, top: 0 }), setPointerCapture() {} };
    gripPicture(node, { may: () => true, move: (from, to, times) => { state.way = state.way.map((sum, i) => sum + to[i] - from[i]); state.nearer *= times; }, ...(options?.told && { released: (speed) => { state.speed = speed; } }) });
    const tell = (type) => (id, [x, y], at) => hears[type]({ pointerId: id, isPrimary: id === 0, pointerType: 'touch', clientX: x, clientY: y, timeStamp: at });
    return { state, press: tell('pointerdown'), drag: tell('pointermove'), lift: tell('pointerup') };
}
const thrown = (speed) => Math.hypot(...speed);
/** Two fingers go apart; their moves are told one after the other at the same moment, as Chrome does it. -> when they were moved last */
function pinch({ press, drag }) {
    press(0, [180, 300], 0);
    press(1, [220, 300], 4);
    for (let i = 1; i <= 8; i++) { drag(0, [180 - 9 * i, 300], i * 16); drag(1, [220 + 9 * i, 300], i * 16); }
    return 8 * 16;
}

test('one finger throws the picture on, and not when it has rested before it lets go', () => {
    for (const [rest, goes] of [[10, true], [200, false]]) {
        const { state, press, drag, lift } = picture({ told: true });
        press(0, [300, 300], 0);
        for (let i = 1; i <= 6; i++) drag(0, [300 - 12 * i, 300], i * 16);
        lift(0, [228, 300], 6 * 16 + rest);
        assert.deepEqual(state.way, [-72, 0]);
        assert.equal(thrown(state.speed) > 0.3, goes);
    }
});

test('two fingers bring it nearer and leave it where it is, however soon they let go', () => {
    for (const rest of [0, 10, 40, 100]) {
        const hand = picture({ told: true }), last = pinch(hand);
        hand.lift(0, [108, 300], last + rest);
        hand.drag(1, [294, 300], last + rest + 8); // the other one is still on its way
        hand.lift(1, [294, 300], last + rest + 12);
        assert.ok(hand.state.nearer > 3);
        assert.equal(thrown(hand.state.speed), 0);
    }
});

test('who goes on with one finger after two can throw it again', () => {
    const hand = picture({ told: true }), last = pinch(hand);
    hand.lift(1, [292, 300], last + 10);
    for (let i = 1; i <= 14; i++) hand.drag(0, [108 + 10 * i, 300], last + 10 + i * 16);
    hand.lift(0, [248, 300], last + 10 + 14 * 16 + 8);
    assert.ok(thrown(hand.state.speed) > 0.3);
});

test('a finger whose lifting nobody has told is no second finger for the next one', () => {
    const { state, press, drag } = picture();
    press(0, [100, 100], 0);
    press(1, [300, 500], 10);
    press(0, [200, 300], 900); // a new touch: the others are long gone
    for (let i = 1; i <= 5; i++) drag(0, [200 + 20 * i, 300], 900 + i * 16);
    assert.equal(state.nearer, 1);
    assert.deepEqual(state.way, [100, 0]);
});
