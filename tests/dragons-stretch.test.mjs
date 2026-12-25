// The owner: "Clean, non distorted heads, limbs and bodies". How far each head, each leg and each trunk is pulled out of the proportions it was painted in, by age, build, muzzle and look.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BOXES, RIGGED } from '../src/data/dragonArt.js';
import { POINTS } from '../src/data/dragonPoints.js';
import { EYES, HIPS, SHAPES } from '../src/data/dragonShapes.js';
import { SNOUTS } from '../src/data/dragonSnouts.js';
import { STATURES } from '../src/data/dragonStatures.js';
import { headFor, seatOf, turnedFace } from '../src/dragons/painted/ahead.js';
import { bodyOf, swell } from '../src/dragons/painted/body.js';
import { spotsIn } from '../src/dragons/painted/figure.js';
import { stillFrame } from '../src/dragons/painted/motion.js';
import { grownOf } from '../src/dragons/painted/rig/grown.js';
import { placesIn } from '../src/dragons/painted/rig/places.js';
import { depthAt, poseOf } from '../src/dragons/painted/rig/pose.js';
import { followRow, layOf, swellRow } from '../src/dragons/painted/rig/rows.js';
import { moved } from '../src/dragons/painted/rig/skin.js';
import { placesAhead, spotsOf } from '../src/dragons/painted/shape.js';
import { muzzleInView, placesOnMuzzle, snoutSpots, snoutsFor } from '../src/dragons/painted/snout.js';
import { bendView } from '../src/dragons/painted/views.js';
import { narrowedOf, wingShapeOf, wingsAt } from '../src/dragons/painted/wings.js';
import { stretchedAt, stretchedIn, worstOf } from './stretched.mjs';

const rigs = Object.fromEntries(RIGGED.map((species) => [species, JSON.parse(readFileSync(new URL(`../public/art/dragons/rig/${species}.json`, import.meta.url)))]));
const round = []; // places all over a circle
for (let a = -1; a <= 1; a += 0.2) for (let b = -1; b <= 1; b += 0.2) if (a * a + b * b <= 1) round.push([a, b]);

/** One dragon, standing with its painted head and with the one that looks at the child, sitting, lying, hungry and from the front -> { name: worstOf } */
function measured(species, look, growth, turn = [0, 0]) {
    const rig = rigs[species], dragon = { species, look, seed: 5 }, body = bodyOf(dragon, { growth }), spots = [HIPS, EYES, ...body.spots, ...spotsOf(look)], snout = snoutSpots(look), found = {};
    const own = { spots, snout, ...spotsIn(rig, species) }, still = { ...stillFrame({}), gaze: { head: turn, eye: turn } }, frame = { ...still, short: body.short, neck: body.neck, head: body.head, wings: body.wings };

    const { points, follow, triangles } = rig.parts.body, headBone = rig.legs + rig.joints.neck.length, pose = poseOf(rig, frame);
    const on = (i, bone) => follow[i].reduce((sum, value, k) => sum + (k % 2 && follow[i][k - 1] === bone ? value : 0), 0), deep = points.map((point, i) => depthAt(point, rig.face) * on(i, headBone));
    const row = swellRow(Float64Array.from(followRow(layOf(points, { deep, follow }), pose.body, pose.face)), placesIn(rig, pose, body, own)), three = [];
    for (let i = 0; i < triangles.length; i += 3) three.push(triangles.slice(i, i + 3));
    const part = (holds) => worstOf(stretchedIn(points, row, three.filter((corners) => corners.every(holds))));
    const { at: [faceX, faceY], size: [wide, high] } = rig.face, inFace = (i) => ((points[i][0] - faceX) / wide) ** 2 + ((points[i][1] - faceY) / high) ** 2 < 1;
    found.head = part((i) => inFace(i) && on(i, headBone) > 0.9);
    found.legs = [1, 2].map((leg) => part((i) => on(i, leg) > 0.9)).reduce((a, b) => (a.bent > b.bent ? a : b));
    found.trunk = part((i) => on(i, 0) > 0.8);

    const other = headFor(species), seat = seatOf(other, rig.joints.neck.at(-1)), muzzle = placesOnMuzzle(look, other), face = turnedFace(other, turn), [middle, crown, chin, across] = other.skull;
    const looks = poseOf(rig, { ...frame, ahead: true }), places = placesIn(rig, looks, body, { ...own, ahead: true });
    found.ahead = worstOf(stretchedAt((point) => swell(moved(looks.head, seat(face(swell(point, muzzle)))), places), round.map(([a, b]) => [middle + 0.47 * a * across, (crown + chin) / 2 + 0.47 * b * (chin - crown)])));

    const [, top, , bottom] = BOXES[species].stand, { put } = grownOf(BOXES[species], POINTS[species], { body: { ...body, wings: wingsAt(body.wings, look), wingShape: wingShapeOf(look) }, spots, snout }, (bottom - top) / (rig.box[3] - rig.box[1]));
    for (const cell of ['sit', 'sleep', 'hungry']) {
        const { eye: [x, y] } = POINTS[species][cell], [left, , right, low] = BOXES[species][cell];
        found[cell] = worstOf(stretchedAt((point) => put(cell, point), round.map(([a, b]) => [x - 0.02 + 0.15 * a - (left + right) / 2, y + 0.01 + 0.13 * b - low])));
    }
    const seen = { ...body, ahead: [...placesAhead(spots), ...muzzleInView(dragon)], wings: wingsAt(body.wings, look, true), narrowed: narrowedOf(species), wingShape: wingShapeOf(look) };
    found.front = worstOf(stretchedAt((point) => bendView(point, 'front', still, seen), round.map(([a, b]) => [0.17 * a, 0.8 + 0.14 * b])));
    return found;
}

/** bent: how many times as long as wide a square may become; uneven: how many times as large as another place of the same part one may be */
function keeps(found, bent, uneven, name, but = {}) {
    for (const [part, { bent: b, uneven: u }] of Object.entries(found)) assert.ok(b < (but[part] ?? bent) && u < Math.max(uneven, but[part] ?? 0), `${name}, ${part}: ${b.toFixed(2)} ${u.toFixed(2)}`);
}

test('at every age heads, legs and trunk keep the proportions they were painted in', () => {
    for (const species of RIGGED) for (const growth of [0, 0.3, 0.6, 1]) keeps(measured(species, {}, growth), 1.3, 1.35, `${species} ${growth}`, { front: 1.55, sleep: 1.45, legs: 1.95, hungry: 1.4, trunk: 1.45, ahead: 1.4 });
});

test('no build, shape or muzzle pulls a head out of shape', () => {
    const looks = [...Object.keys(STATURES).map((stature) => ({ stature })), ...Object.keys(SHAPES).map((shape) => ({ shape })), ...Object.keys(SNOUTS).map((snout) => ({ snout }))];
    for (const species of RIGGED) for (const look of looks) {
        if (look.snout && !snoutsFor(species).includes(look.snout)) continue;
        for (const growth of [0, 0.5, 1]) {
            const { legs, trunk, ...heads } = measured(species, look, growth);
            keeps(heads, 1.85, 1.7, `${species} ${JSON.stringify(look)} ${growth}`);
            keeps({ legs, trunk }, 1.9, 2.4, `${species} ${JSON.stringify(look)} ${growth}`, { legs: 2.3 });
        }
    }
});

test('a head that turns as far as it can is not squeezed at its rim', () => {
    for (const species of RIGGED) for (const turn of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const { head, ahead, front } = measured(species, {}, 0.3, turn);
        keeps({ head, ahead, front }, 1.75, 1.55, `${species} ${turn}`);
    }
});

test('measuring: a square that is twice as wide, one that is turned, one that is folded over', () => {
    const over = (field) => stretchedAt(field, [[0.3, 0.4]])[0];
    for (const [field, long, short] of [[([x, y]) => [2 * x, y], 2, 1], [([x, y]) => [y, -x], 1, 1], [([x, y]) => [-x, y], 1, -1]]) {
        const one = over(field);
        assert.ok(Math.abs(one.long - long) < 1e-6 && Math.abs(one.short - short) < 1e-6);
    }
    const [three] = stretchedIn([[0, 0], [1, 0], [0, 1]], [5, 5, 7, 5, 5, 6], [[0, 1, 2]]);
    assert.ok(Math.abs(three.long - 2) < 1e-9 && Math.abs(three.short - 1) < 1e-9 && worstOf([three]).bent > 1.99);
});
