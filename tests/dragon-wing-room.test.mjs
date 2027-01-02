// Wings open only as far as the picture has room (src/dragons/form/wing-room.js, lowest.wings() in settle.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BufferGeometry } from 'three';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { WINGS } from '../src/data/dragonWears.js';
import { createForm } from '../src/dragons/form/form.js';
import { headingOf, movesOf } from '../src/dragons/form/moves.js';
import { surfaceOf } from '../src/dragons/form/rig.js';
import { wingsWithin } from '../src/dragons/form/wing-room.js';
import { natureOf } from '../src/dragons/painted/body.js';
import { act, createMotion, frameOf, letLookAhead, letTurn, step } from '../src/dragons/painted/motion.js';
import { seeded } from '../src/dragons/random.js';

const ROOM = { aside: 0.88 / 0.86, high: 1.07 / 0.86 }, UP = [0, 1, 0]; // of a live picture, in heights of a form
const file = (name) => new URL(`../public/art/dragons/form/${name}`, import.meta.url);
function formOf(dragon, growth) {
    const name = KIND_FORMS[dragon.species], raw = readFileSync(file(`${name}-coarse.bin`)), rig = JSON.parse(readFileSync(file(`${name}-coarse.json`)));
    return createForm({ name, rig, surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), fins: Infinity, lines: null, geometry: new BufferGeometry(), map: null, skins: null, growths: null, head: null }, { dragon, growth, fed: 0.65 });
}
/** How much of the room a dragon that stands and then cheers takes at the most with all it has: [as its wings want it, as they are drawn], and how much smaller its wings get. */
function cheering(dragon) {
    const form = formOf(dragon, 1), room = { aside: ROOM.aside / form.drawn, high: ROOM.high / form.drawn }, motion = createMotion({ mood: 'happy', facing: 'right', look: 'child' }, seeded(5)), most = [0, 0];
    let least = 1;
    letTurn(motion); letLookAhead(motion);
    for (let i = 0; i < 90; i++) {
        if (i === 20) act(motion, 'happy');
        step(motion, 1 / 30);
        if (i % 5) continue;
        const frame = frameOf(motion), heading = headingOf(frame), { pose } = movesOf(form.rest, frame, Math.cos(heading), natureOf(dragon)), within = wingsWithin(form.wings(pose, heading, UP, room));
        for (const k of [0, 1]) { const { left, right } = form.room({ ...pose, wide: pose.wide * (k ? within : 1) }, heading); most[k] = Math.max(most[k], Math.max(left, right) / room.aside); }
        least = Math.min(least, within);
    }
    return { most, least };
}

test('the widest wings stay in the picture while a dragon stands and while it cheers', () => {
    for (const [species, look] of [['gipfelgucker', { wings: 'large' }], ['farnfluegel', { wings: 'large' }], ['frostling', { wings: 'large' }], ['schneeflitz', { wings: 'large', wingType: 'feathers' }]]) {
        const { most: [wanted, drawn], least } = cheering({ species, seed: 7, look });
        assert.ok(wanted > 1 && drawn <= 1.005 && least < 1, `${species}: ${wanted.toFixed(2)} ${drawn.toFixed(3)}`);
    }
});

test('whoever has room keeps its wings as they are', () => {
    for (const species of ['frostling', 'moosruecken']) assert.equal(cheering({ species, seed: 7, look: { wings: 'small' } }).least, 1);
    assert.ok(WINGS.small < 1);
});

test('near the edge they come ever closer to it, without a jerk and never over it', () => {
    let before = 0;
    for (let taken = 0; taken < 4; taken += 0.01) {
        const drawn = taken * wingsWithin(taken);
        assert.ok(drawn <= 1 && drawn >= before && drawn - before < 0.0101, `${taken}`);
        before = drawn;
    }
});
