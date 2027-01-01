import test from 'node:test';
import assert from 'node:assert/strict';
import { POSTS, SCENE, STEPS } from '../src/data/garden.js';
import { openSteps } from '../src/garden/rules.js';
import { DRAGON_SPOTS } from '../src/garden/dragons.js';
import { beyond, bubbleLeft, gardenView, guideSpot, landHeight, missingText, signSpot, touchBoxes } from '../src/garden/view.js';

test('a new garden offers the first step and says how many stars are missing', () => {
    const view = gardenView(1, { done: {} });
    assert.equal(view.balance, 1);
    assert.equal(view.done, 0);
    assert.equal(view.total, STEPS.length);
    assert.equal(view.complete, false);
    assert.deepEqual(view.steps, [{ step: STEPS[0], affordable: false, missing: STEPS[0].cost - 1 }]);
    assert.equal(gardenView(STEPS[0].cost, { done: {} }).steps[0].affordable, true);
});

test('a finished garden offers nothing more', () => {
    const garden = { done: Object.fromEntries(STEPS.map((step) => [step.id, step.looks[0].id])) };
    const view = gardenView(9999, garden);
    assert.equal(view.complete, true);
    assert.deepEqual(view.steps, []);
});

test('the missing stars are told in proper German', () => {
    assert.match(missingText(1), /^Dir fehlt noch 1 Stern\./);
    assert.match(missingText(4), /^Dir fehlen noch 4 Sterne\./);
});

/** Every pair of steps that can be open at the same time. */
function pairs() {
    const byId = Object.fromEntries(STEPS.map((step) => [step.id, step])), needs = (a, b) => a.after.some((id) => id === b.id || needs(byId[id], b));
    return STEPS.flatMap((a, i) => STEPS.slice(i + 1).filter((b) => !needs(a, b) && !needs(b, a)).map((b) => [a, b]));
}

test('signs that stand in the garden at the same time do not lie on each other, also on a phone held sideways', () => {
    const unit = landHeight(568, 320) / SCENE.height; // the smallest garden
    for (const [a, b] of pairs()) {
        const [ax, ay] = signSpot(a), [bx, by] = signSpot(b);
        assert.ok(Math.abs(ax - bx) * unit >= 48 || Math.abs(ay - by) * unit >= 48, `${a.id} and ${b.id}`);
    }
    for (const step of STEPS) { const [x, y] = signSpot(step); assert.ok(x > 40 && x < SCENE.width - 40 && y > 100 && y < SCENE.height - 10, step.id); }
});

test('the dragon that leads stands beside the place, on the ground, and not in front of a sign where there is another place', () => {
    for (const step of STEPS) {
        const [x, y] = guideSpot(step);
        assert.ok(Math.abs(x - step.at[0]) > 100 && x > 60 && x < SCENE.width - 60 && y >= 480 && y <= 612, step.id);
    }
    const nest = STEPS[0], after = openSteps({ done: { nest: 'straw' } }).map(signSpot), [x] = guideSpot(nest, [], after);
    assert.ok(after.every(([a, b]) => Math.hypot(a - x, b - 496) > 60));
});

test('on a phone held sideways, where the signs are large, no sign stands on the head of the dragon that leads', () => {
    const unit = landHeight(844, 390) / SCENE.height, done = Object.fromEntries(STEPS.slice(0, 10).map((step) => [step.id, step.looks[0].id])), open = openSteps({ done });
    for (const step of open) {
        const signs = open.filter((other) => other !== step).map(signSpot), [x, y] = guideSpot(step, DRAGON_SPOTS, signs, unit);
        for (const [a, b] of signs) assert.ok(Math.abs(a - x) > 30 + 33 / unit || b + 58 / unit < y - 100 || b - 15 / unit > y, `${step.id}: a sign at ${a}, ${b} on the dragon at ${x}, ${y}`);
    }
});

test('the bubble stands over the dragon that speaks and leaves the faces of the others free where it can', () => {
    const room = { from: 10, to: 1000 };
    assert.equal(bubbleLeft(500, 300, room), 350);
    assert.equal(bubbleLeft(60, 300, room), 10);
    const left = bubbleLeft(500, 300, { ...room, faces: [[620, 700]] });
    assert.ok(left + 300 <= 620 && left <= 500 - 22 && left + 300 >= 500 + 22, `${left}`);
    assert.equal(bubbleLeft(500, 300, { ...room, faces: [[480, 560]] }), 350); // that one stands right beside it: nothing is gained
    assert.ok(bubbleLeft(500, 300, { from: 340, to: 1000, faces: [[620, 700]] }) >= 340);
});

test('the garden fills a phone held sideways, and upright there is sky above it so that enough of it is in sight', () => {
    assert.equal(landHeight(640, 360), 360);
    assert.equal(landHeight(360, 800), 576);
    assert.equal(landHeight(0, 0), 0);
    assert.equal(landHeight(3600, 700), 2 * SCENE.height); // wider than the garden: it still fills the window
});

test('the signs at the edges point to the nearest place beyond them', () => {
    const at = (...all) => all.map((x) => [x, 700]), corner = { wide: 100, top: 600 };
    assert.deepEqual(beyond(at(100, 300, 900, 1500), 400, 800, corner), { left: 300, right: 900 });
    assert.deepEqual(beyond(at(500), 400, 800, corner), { left: null, right: null });
    assert.deepEqual(beyond([], 400, 800, corner), { left: null, right: null });
    assert.deepEqual(beyond(at(300, 750, 900), 400, 800, corner), { left: 300, right: null }, 'a sign stands where that one would');
    assert.deepEqual(beyond([[300, 700], [750, 500], [900, 700]], 400, 800, corner), { left: 300, right: 900 }, 'one farther up is not in its way');
    assert.deepEqual(beyond(at(300, 900), 400, 800, { ...corner, posts: [[390, 700]] }), { left: null, right: 900 }, 'not before a signpost, even if that is half out of sight');
});

test('every finished thing can be touched: some of it is free for a finger, whatever else stands there', () => {
    const FREE = 54; // 48 px on a phone, where the garden is a little smaller than drawn
    assert.deepEqual(touchBoxes({ done: {} }), []);
    const boxes = touchBoxes({ done: Object.fromEntries(STEPS.map((step) => [step.id, step.looks[0].id])) });
    assert.equal(boxes.length, STEPS.length);
    boxes.forEach(({ step, box: [left, top, width, height] }, i) => {
        const over = boxes.slice(i + 1).filter(({ box }) => box[0] < left + width && box[0] + box[2] > left && box[1] < top + height && box[1] + box[3] > top);
        const spots = [];
        for (let x = left; x <= left + width - FREE; x += 3) for (let y = top; y <= top + height - FREE; y += 3) spots.push([x, y]);
        assert.ok(spots.some(([x, y]) => over.every(({ box: b }) => b[0] >= x + FREE || b[0] + b[2] <= x || b[1] >= y + FREE || b[1] + b[3] <= y)), `${step.id} is covered`);
    });
});

test('no price sign stands before a signpost, also on a phone held sideways, where both are widest beside the garden', () => {
    const unit = landHeight(568, 320) / SCENE.height, sign = 62 / unit, post = 68 / unit, high = 90 / unit, touch = 4 / unit; // their sizes in px (garden.css) as scene units; so much of them may touch
    for (const [id, { at: [x, y] }] of Object.entries(POSTS)) for (const step of STEPS) {
        const [a, b] = signSpot(step);
        assert.ok(b < y - high || Math.abs(a - x) > (sign + post) / 2 - touch, `${step.id} before the way to ${id}: ${Math.abs(a - x)}`);
    }
});

test('what is on offer can be touched itself, not only its sign, and what is finished stays what it was', () => {
    const garden = { done: {} }, { steps } = gardenView(99, garden), boxes = touchBoxes(garden, steps);
    assert.deepEqual(boxes.map(({ step }) => step.id).sort(), steps.map(({ step }) => step.id).sort());
    assert.ok(boxes.every(({ step, offer }) => offer.step === step));
    const [first] = steps, later = { done: { [first.step.id]: first.step.looks[0].id } }, next = touchBoxes(later, gardenView(99, later).steps);
    assert.equal(next.find(({ step }) => step === first.step).offer, null);
    assert.ok(next.some(({ offer }) => offer));
});
