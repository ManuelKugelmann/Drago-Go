import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { BOXES } from '../src/data/dragonArt.js';
import { QUARTER_HEADS } from '../src/data/dragonQuarterHeads.js';
import { feetIn, headFor, inPicture, mouthAhead, seatOf, tallIn, turnedFace } from '../src/dragons/painted/ahead.js';
import { createMotion, frameOf, letLookAhead, letMorph, lookAt, act, setLook, step } from '../src/dragons/painted/motion.js';
import { seeded } from '../src/dragons/random.js';

const run = (motion, seconds, each = () => {}) => { for (let t = 0; t < seconds; t += 1 / 60) { step(motion, 1 / 60); each(frameOf(motion)); } return frameOf(motion); };
const stands = (look) => { const motion = createMotion(look, seeded(3)); letMorph(motion, true); letLookAhead(motion); return motion; };

const LOOKS = [{}, { bare: true }, { worn: true }];

test('every painted dragon has a head that looks at the child, with its eyes and its mouth in it', () => {
    for (const species of Object.keys(BOXES)) for (const look of LOOKS) {
        const head = headFor(species, look), { kind, path, eyes, skull: [middle, crown, chin, wide], mouth: [left, right, , , , , deep] } = head;
        assert.equal(kind, !look.worn && Object.hasOwn(QUARTER_HEADS, species) && (!look.bare || QUARTER_HEADS[species].line) ? 'quarter' : 'heads', species);
        for (const folder of [path, `relief/${path}`]) assert.ok(existsSync(new URL(`../public/art/dragons/${folder}/${species}.webp`, import.meta.url)), `${folder} ${species}`);
        assert.ok(crown < chin && wide > 0.1 && Math.abs(middle - 0.5) < 0.14 && tallIn(head) > 0.8 && tallIn(head) < 4, species);
        assert.equal(eyes.length, 2, species);
        for (const [x, y] of eyes) assert.ok(Math.abs(x - middle) < wide / 2 && y > crown && y < chin, species);
        assert.ok(left > 0 && right < 1 && right - left > 0.08 && deep > 0.05, species);
        for (const skin of [false, true]) assert.ok(inPicture(head, eyes.map(([x, y]) => [x, y]), skin).every((at) => at > 0 && at < 1), species);
    }
});

test('the rainbow is counted from the same feet in the turned head as in the painting', () => {
    const joint = [645, 475], foot = [500, 1080], BODY = 780, TALL = 1.5;
    for (const species of Object.keys(BOXES)) for (const look of LOOKS) {
        const head = headFor(species, look), { skull: [middle, crown, chin], eyes } = head, tall = tallIn(head) * TALL; // of the dragon, in widths of the picture
        for (const [at, skin] of [[[middle, (crown + chin) / 2], false], [eyes[0], true]]) {
            const [u, v] = inPicture(head, [at], skin), [left, down] = feetIn(head, joint, foot, at, skin), [x, y] = seatOf(head, joint)(at);
            assert.ok(Math.abs((u - left) / tall - (x - foot[0]) / BODY) < 1e-6 && Math.abs(((v - down) * TALL) / tall - (y - foot[1]) / BODY) < 1e-6, species);
        }
    }
});

test('its chin sits at the top of the neck, the middle of the face turns and its edge stays', () => {
    for (const worn of [true, false]) {
    const head = headFor('echohorn', { worn }), { skull: [middle, crown, chin, wide] } = head, seat = seatOf(head, [645, 475]), face = turnedFace(head, [1, 0]);
    assert.ok(Math.hypot(seat([middle, chin])[0] - 645, seat([middle, chin])[1] - 475) < 60);
    assert.ok(seat([middle, crown])[1] < 300);
    assert.ok(face([middle, (crown + chin) / 2])[0] > middle + 0.05 * wide);
    assert.deepEqual(face([middle + wide / 2, (crown + chin) / 2]), [middle + wide / 2, (crown + chin) / 2]);
    }
});

test('an open mouth leaves room to the chin', () => {
    for (const species of Object.keys(BOXES)) for (const look of LOOKS) { const { gape, deep } = mouthAhead(headFor(species, look), 1); assert.ok(gape[2] > 0 && gape[2] < 0.7 * deep, species); }
    assert.equal(mouthAhead(headFor('echohorn'), 0).gape[2], 0);
});

test('a standing dragon turns its face to the child behind a blink, and keeps it there', () => {
    const motion = stands({ look: 'child' }), seen = [];
    run(motion, 1, (frame) => seen.push(frame));
    const change = seen.findIndex((frame) => frame.ahead);
    assert.ok(change > 3 && change < 30);
    assert.ok(seen[change].lid > 0.9 && seen[change - 1].lid > 0.9, 'nobody sees two heads');
    let tilted = 0;
    run(motion, 20, (frame) => { assert.ok(frame.ahead); tilted = Math.max(tilted, Math.abs(frame.tilt)); });
    assert.ok(tilted > 0.04 && tilted < 0.1);
});

test('it turns back to walk, to eat, for a thing and for a finger; one that is not told to stays as it was', () => {
    for (const other of [(motion) => act(motion, 'walk'), (motion) => act(motion, 'eat'), (motion) => setLook(motion, { look: { x: 0.8, y: 0 } }), (motion) => lookAt(motion, { x: 0.5, y: 0 })]) {
        const motion = stands({ look: 'child' });
        run(motion, 1);
        other(motion);
        assert.ok(!run(motion, 0.6).ahead);
    }
    run(stands({}), 3, (frame) => assert.ok(!frame.ahead));
    run(stands({ look: 'child', pose: 'sit' }), 3, (frame) => assert.ok(!frame.ahead || frame.cell !== 'sit'));
});
