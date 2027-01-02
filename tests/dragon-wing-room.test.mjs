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
import { aheadIn, COMPACT_ROOM, wingsInPicture, wingsWithin } from '../src/dragons/form/wing-room.js';
import { natureOf } from '../src/dragons/painted/body.js';
import { goOn } from '../src/dragons/painted/going.js';
import { act, createMotion, frameOf, letLookAhead, letTurn, step, stillFrame } from '../src/dragons/painted/motion.js';
import { seeded } from '../src/dragons/random.js';

const ROOM = { aside: 0.88 / 0.86, high: 1.07 / 0.86 }, UP = [0, 1, 0]; // of a live picture, in heights of a form
const file = (name) => new URL(`../public/art/dragons/form/${name}`, import.meta.url);
function formOf(dragon, growth) {
    const name = KIND_FORMS[dragon.species], raw = readFileSync(file(`${name}-coarse.bin`)), rig = JSON.parse(readFileSync(file(`${name}-coarse.json`)));
    return createForm({ name, rig, surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)), fins: Infinity, lines: null, geometry: new BufferGeometry(), map: null, skins: null, growths: null, head: null }, { dragon, growth, fed: 0.65 });
}
/** How much of the room a dragon that stands and then cheers, or goes up over something, takes at the most with its wings: as they want it, as they are drawn, and how much smaller its wings get. */
function most(dragon, over = false) {
    const form = formOf(dragon, 1), motion = createMotion({ mood: 'happy', facing: 'right', look: 'child' }, seeded(5)), taken = [0, 0];
    let least = 1;
    letTurn(motion); letLookAhead(motion);
    for (let i = 0; i < 90; i++) {
        if (i === 20 && !over) act(motion, 'happy');
        if (i >= 20 && over) goOn(motion.going, 0.03, true);
        step(motion, 1 / 30);
        if (i % (over ? 2 : 5)) continue;
        const frame = frameOf(motion), heading = headingOf(frame), moves = movesOf(form.rest, frame, Math.cos(heading), natureOf(dragon)), { pose, squash } = moves;
        const ahead = aheadIn(frame.leap, heading), room = { aside: (ROOM.aside / form.drawn - Math.abs(ahead)) / (1 + 0.3 * squash), high: (ROOM.high / form.drawn - frame.hop / 0.86 / form.drawn) / (1 - squash) }, within = wingsWithin(form.wings(moves, heading, UP, room));
        const of = (wide) => { const { left, right, top } = form.room({ ...moves, pose: { ...pose, wide: pose.wide * wide } }, heading, UP); return [left / room.aside, right / room.aside, top / room.high]; }, bare = of(0.01);
        for (const k of [0, 1]) taken[k] = Math.max(taken[k], ...of(k ? within : 1).filter((share, i) => share > bare[i] + 1e-3)); // the rest of it is as large as it is
        least = Math.min(least, within);
    }
    return { wanted: taken[0], drawn: taken[1], least };
}

test('the widest wings stay in the picture while a dragon stands and while it cheers', () => {
    for (const [species, look] of [['gipfelgucker', { wings: 'large' }], ['farnfluegel', { wings: 'large' }], ['frostling', { wings: 'large' }], ['schneeflitz', { wings: 'large', wingType: 'feathers' }]]) {
        const { wanted, drawn, least } = most({ species, seed: 7, look });
        assert.ok(wanted > 1 && drawn <= 0.975 && least < 1, `${species}: ${wanted.toFixed(2)} ${drawn.toFixed(3)}`);
    }
});

test('in the square of a still picture, too, they end before its edge', () => {
    const half = 0.5 / 0.8 / 0.86, high = 1.07 / 0.86; // SQUARE of painted/canvas.js, in heights of a form
    for (const species of ['farnfluegel', 'frostling', 'gipfelgucker']) {
        const dragon = { species, seed: 7, look: { wings: 'large' } }, form = formOf(dragon, 1), frame = stillFrame({ pose: 'stand' }), heading = headingOf(frame), moves = movesOf(form.rest, frame, Math.cos(heading), natureOf(dragon)), reach = () => { const { left, right } = form.room(moves, heading, UP); return Math.max(left, right) * form.drawn; };
        const wanted = reach();
        moves.pose.wide *= wingsWithin(form.wings(moves, heading, UP, { aside: half / form.drawn, high: high / form.drawn }));
        assert.ok(wanted > half && reach() < half, `${species}: ${(wanted / half).toFixed(2)} ${(reach() / half).toFixed(2)}`);
    }
});

test('in a small picture which a dragon fills only too wide wings are smaller, and the body that takes its place on the map begins with them like that', () => {
    const widthOf = (dragon) => {
        const form = formOf(dragon, 1), frame = stillFrame({ pose: 'stand' }), heading = headingOf(frame), moves = movesOf(form.rest, frame, Math.cos(heading), natureOf(dragon)), size = 0.86 * form.drawn, wide = wingsInPicture(form, moves, heading, UP, size);
        moves.pose.wide *= wide;
        const { left, right } = form.room(moves, heading, UP);
        return { wide, reach: Math.max(left, right) * size };
    };
    const { wide, reach } = widthOf({ species: 'farnfluegel', seed: 7, look: { wings: 'large' } });
    assert.ok(wide < 0.95 && reach <= COMPACT_ROOM.aside, `${wide.toFixed(2)} ${reach.toFixed(2)}`);
    assert.equal(widthOf({ species: 'glutnase', seed: 7, look: { wings: 'small' } }).wide, 1);
});

test('wings that were folded while it stood are known as they are open, too', () => {
    for (const over of [false, true]) {
        const { wanted, drawn } = most({ species: 'glutnase', seed: 7, look: { wingType: 'fingers', wingShape: 'narrow' } }, over);
        assert.ok((wanted > 1 || !over) && drawn <= 0.975, `${over ? 'over something' : 'for joy'}: ${wanted.toFixed(2)} ${drawn.toFixed(3)}`);
    }
});

test('over something it lies so far ahead that its tail has room, too, whichever way it looks', () => {
    for (const species of ['farnfluegel', 'glutnase', 'frostling', 'kohlebauch']) for (const facing of ['right', 'left']) {
        const dragon = { species, seed: 7, look: {} }, form = formOf(dragon, 1), aside = ROOM.aside / form.drawn, motion = createMotion({ mood: 'happy', facing, look: 'child' }, seeded(5));
        let most = 0;
        letTurn(motion); letLookAhead(motion);
        for (let i = 0; i < 60; i++) {
            goOn(motion.going, 0.03, true);
            step(motion, 1 / 30);
            if (i % 5) continue;
            const frame = frameOf(motion), heading = headingOf(frame), moves = movesOf(form.rest, frame, Math.cos(heading), natureOf(dragon)), { left, right } = form.room({ ...moves, pose: { ...moves.pose, wide: 0.5 } }, heading), ahead = aheadIn(frame.leap, heading);
            most = Math.max(most, (left - ahead) / aside, (right + ahead) / aside);
        }
        assert.ok(motion.going.air === 1 && most <= 1, `${species} ${facing}: ${most.toFixed(3)}`);
    }
});

test('whoever has room keeps its wings as they are', () => {
    for (const species of ['frostling', 'moosruecken']) assert.equal(most({ species, seed: 7, look: { wings: 'small' } }).least, 1);
    assert.ok(WINGS.small < 1);
});

test('near the edge they come ever closer to it, without a jerk and never over it', () => {
    let before = 0;
    for (let taken = 0; taken < 4; taken += 0.01) {
        const drawn = taken * wingsWithin(taken);
        assert.ok(drawn <= 0.95 + 1e-9 && drawn >= before && drawn - before < 0.0101, `${taken}`);
        before = drawn;
    }
});

test('folded wings are measured as they are folded, whatever was asked before', () => {
    const dragon = { species: 'frostling', seed: 7, look: { wingType: 'feathers', wingShape: 'narrow' } }, form = formOf(dragon, 1), frame = stillFrame({ pose: 'stand' }), heading = headingOf(frame), moves = movesOf(form.rest, frame, Math.cos(heading), natureOf(dragon));
    const fresh = form.room(moves, heading).top, open = form.room({ ...moves, spread: 1 }, heading).top;
    assert.ok(open > fresh + 0.1, `${open.toFixed(2)} ${fresh.toFixed(2)}`);
    assert.equal(form.room(moves, heading).top, fresh);
});
