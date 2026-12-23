import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { RIGGED } from '../src/data/dragonArt.js';
import { MOODS } from '../src/data/dragonMoods.js';
import { bodyOf } from '../src/dragons/painted/body.js';
import { createMotion, frameOf, letTurn, loopFrame, setLook, step, stillFrame } from '../src/dragons/painted/motion.js';
import { FRONT_EYES } from '../src/data/dragonEyes.js';
import { lookThrough, netOnEye } from '../src/dragons/painted/eyes.js';
import { placesAhead } from '../src/dragons/painted/shape.js';
import { wingsAt } from '../src/dragons/painted/wings.js';
import { bendView, cellOf, STRIP, VIEWS } from '../src/dragons/painted/views.js';

/** A body as the turned views get it (figure.js). */
const turnedBody = (options) => { const body = bodyOf({ seed: 4 }, options); return { ...body, ahead: placesAhead(body.spots), wings: wingsAt(body.wings, undefined, true) }; };
const near = (a, b) => Math.abs(a - b) < 1e-6;
const plain = turnedBody({ growth: 1 });

test('every dragon with parts has its other views', () => {
    for (const species of RIGGED) assert.ok(existsSync(new URL(`../public/art/dragons/turns/${species}.webp`, import.meta.url)), species);
});

for (const view of VIEWS) {
    test(`${view}: the loops close, and one foot is always on the ground`, () => {
        for (const action of ['walk', 'fly', undefined]) for (const place of [[-0.1, 0], [0.1, 0], [0.4, 0.6], [0, 0.9]]) {
            const [first, last] = [0, 1].map((at) => bendView(place, view, loopFrame(at, { action }, plain), plain));
            assert.ok(near(first[0], last[0]) && near(first[1], last[1]), `${action} ${place}`);
        }
        for (let at = 0; at < 1; at += 0.05) {
            const feet = [-0.12, 0.12].map((x) => bendView([x, 0], view, loopFrame(at, { action: 'walk' }, plain), plain)[1]);
            assert.ok(Math.min(...feet) < 0.012, `${at} ${feet}`);
        }
    });
    test(`${view}: the picture never folds over itself`, () => {
        for (const mood of Object.keys(MOODS)) for (const growth of [0, 0.6, 1]) for (const fed of [0, 1]) for (const action of ['walk', 'fly']) for (let at = 0; at < 1; at += 0.125) {
            const body = turnedBody({ growth, fed }), frame = loopFrame(at, { action, mood }, body), go = (x, y) => bendView([x, y], view, frame, body), by = 0.02;
            for (let x = -0.6; x <= 0.6; x += 0.08) for (let y = 0; y <= 1.05; y += 0.07) {
                if (Math.abs(x) > 0.36 && y > 0.94 && !(view === 'halfBack' && x > 0)) continue; // above the wings nothing is painted
                const a = go(x, y), b = go(x + by, y), c = go(x, y + by);
                assert.ok((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0, `${mood} ${action} ${at} ${x.toFixed(2)} ${y.toFixed(2)}`);
            }
        }
    });
}

test('from behind a wide tip of the tail swings as a whole, and the feet stay', () => {
    const at = (x, y, wag) => bendView([x, y], 'back', { ...loopFrame(0, {}, plain), wag }, plain)[0];
    for (const wag of [-Math.PI / 2, Math.PI / 2]) {
        const moved = [-0.1, 0, 0.1].map((x) => at(x, -0.05, wag) - at(x, -0.05, 0));
        assert.ok(Math.abs(moved[1]) > 0.03 && moved.every((dx) => Math.abs(dx - moved[1]) < 0.003), `${moved}`);
        for (const x of [-0.12, 0.12]) assert.ok(Math.abs(at(x, 0, wag) - at(x, 0, 0)) < 0.001);
    }
});

test('it turns narrow before the picture changes, and lies down only when seen from the side', () => {
    const motion = createMotion({}, () => 0.5), run = (seconds, check = () => {}) => { for (let t = 0; t < seconds; t += 1 / 60) { step(motion, 1 / 60); check(frameOf(motion)); } };
    setLook(motion, { facing: 'back' });
    run(1);
    assert.equal(frameOf(motion).view, 'side'); // its pictures are not there yet
    letTurn(motion);
    let before = frameOf(motion);
    const smoothly = (frame) => { if (frame.view !== before.view) assert.ok(Math.abs(frame.flip) < 0.2); before = frame; };
    run(1, smoothly);
    assert.deepEqual([before.view, before.flip], ['back', 1]);
    setLook(motion, { facing: 'backLeft' });
    run(1, smoothly);
    assert.deepEqual([before.view, before.flip], ['halfBack', -1]);
    setLook(motion, { pose: 'lie' });
    run(3, (frame) => { smoothly(frame); assert.ok(frame.view === 'side' || frame.cell !== 'sleep'); });
    assert.deepEqual([before.view, before.cell], ['side', 'sleep']);
});

test('seen from the front it blinks, from behind nobody sees it', () => {
    assert.equal(cellOf('front', { cell: 'stand', lid: 0 }), 'front');
    assert.equal(cellOf('front', { cell: 'blink', lid: 0 }), 'frontShut');
    assert.equal(cellOf('front', { cell: 'stand', lid: 1 }), 'frontShut');
    assert.equal(cellOf('back', { cell: 'blink', lid: 1 }), 'back');
    for (const view of VIEWS) assert.ok(STRIP.includes(cellOf(view, { cell: 'blink', lid: 1 })));
});

test('eyes from the front: the pupil moves, the edge of the eye stays, and nothing folds', () => {
    for (const species of RIGGED) {
        assert.equal(FRONT_EYES[species].length, 2, species);
        for (const box of FRONT_EYES[species]) {
            const net = netOnEye(box), lines = Math.sqrt(net.shares.length), middle = (net.shares.length - 1) / 2;
            assert.deepEqual(lookThrough(net, box, [0, 0]), net.shares);
            for (const look of [[1, 0], [-1, 0], [0, 1], [0.8, -0.8]]) {
                const from = lookThrough(net, box, look);
                assert.ok(Math.sign(net.shares[middle][0] - from[middle][0]) === Math.sign(look[0]) && Math.sign(net.shares[middle][1] - from[middle][1]) === Math.sign(look[1]));
                for (let i = 0; i < from.length; i++) {
                    const c = i % lines, r = Math.floor(i / lines);
                    if (c === 0 || r === 0 || c === lines - 1 || r === lines - 1) assert.deepEqual(from[i], net.shares[i]);
                    if (c > 0) assert.ok(from[i][0] > from[i - 1][0]);
                    if (r > 0) assert.ok(from[i][1] > from[i - lines][1]);
                }
            }
        }
    }
});

test('from the front the face turns with a look, the head stays, and nothing folds', () => {
    for (const growth of [0, 1]) for (const head of [[1, 0], [-1, 0], [0, 1], [0.8, -0.8]]) {
        const body = turnedBody({ growth, fed: 0.5 }), ahead = { ...loopFrame(0, {}, body), gaze: { eye: [0, 0], head: [0, 0] } }, frame = { ...ahead, gaze: { eye: head, head } };
        const go = (x, y) => bendView([x, y], 'front', frame, body), by = 0.02, nose = go(0, 0.8), before = bendView([0, 0.8], 'front', ahead, body);
        if (head[0]) assert.ok((nose[0] - before[0]) * head[0] > 0.01, `${head}`);
        if (head[1]) assert.ok((before[1] - nose[1]) * head[1] > 0.01, `${head}`);
        for (let x = -0.3; x <= 0.3; x += 0.03) for (let y = 0.5; y <= 1.05; y += 0.03) {
            const a = go(x, y), b = go(x + by, y), c = go(x, y + by);
            assert.ok((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0, `${head} ${x.toFixed(2)} ${y.toFixed(2)}`);
        }
    }
});

test('from the front the head goes against the way of the eye, the feet stay, and the neck holds together', () => {
    const at = (y, aside) => bendView([0, y], 'front', { ...stillFrame({}), aside }, { belly: 0, head: 0, short: 0, wings: 1 })[0];
    assert.ok(at(0.85, 1) < at(0.85, 0) && at(0.85, -1) > at(0.85, 0));
    assert.equal(at(0.1, 1), at(0.1, 0));
    for (let y = 0.4; y < 0.9; y += 0.01) assert.ok(Math.abs((at(y + 0.01, 1) - at(y + 0.01, 0)) - (at(y, 1) - at(y, 0))) < 0.002);
});
