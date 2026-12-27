// The eyes of the dragons as 3D forms: balls behind openings that are cut into their skin (src/dragons/form/eyeballs.js), and what is said about them in the data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EYE_DOMES, EYE_SEATS, EYES_APART, eyeSeatOf } from '../src/data/dragonEyeSeats.js';
import { EYEBALLS, KIND_EYEBALLS, eyeballOf } from '../src/data/dragonEyeballs.js';
import { EYE_CUTS, KIND_CUTS, eyeCutOf } from '../src/data/dragonEyeCuts.js';
import { KIND_LASHES, LASHES } from '../src/data/dragonLashes.js';
import { IRIS_SIZES, KIND_IRISES, PUPILS, PUPIL_SIZES, irisOf } from '../src/data/dragonPupils.js';
import { KIND_FORMS } from '../src/data/dragonForms.js';
import { REFLECTIONS, reflectionsOf } from '../src/data/dragonReflections.js';
import { SPECIES } from '../src/data/dragons.js';
import { BALL, EYEBALL, EYE_SIZE, eyeOf } from '../src/dragons/form/eyeballs.js';
import { besideHead, glintOf, sunToneOf, uprightOf } from '../src/dragons/form/glints.js';
import { seatedIn } from '../src/dragons/form/eye-seats.js';
import { reshaped } from '../src/dragons/form/reshape.js';
import { surfaceOf } from '../src/dragons/form/rig.js';
import { eyesFor, tintOf } from '../src/dragons/form/tint.js';

const file = (name) => new URL(`../public/art/dragons/form/${name}`, import.meta.url), KINDS = Object.keys(KIND_EYEBALLS).concat(Object.keys(KIND_CUTS)).filter((name, i, all) => all.indexOf(name) === i && !name.startsWith('sky'));
function formOf(net) {
    const raw = readFileSync(file(`${net}.bin`)), rig = JSON.parse(readFileSync(file(`${net}.json`)));
    return { rig, surface: surfaceOf(rig, raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length)) };
}
const seated = ({ rig, surface }, dragon, growth) => ({ rig: seatedIn(rig, surface, dragon, eyesFor(rig, dragon, growth).size, growth), surface });
const madeOf = ({ rig, surface }, dragon, growth) => reshaped(rig, surface, dragon, { growth, fed: 0.65, colours: tintOf(dragon), eyeSize: eyesFor(rig, dragon, growth).size });
const leftBall = ({ rough }) => { const all = [...rough].flatMap((one, i) => (one === EYEBALL ? [i] : [])); return all.slice(0, all.length / 2); };
const sub = (a, b) => a.map((value, k) => value - b[k]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

test('eyes: every kind has an opening, an iris and a pupil of its own', () => {
    for (const id of Object.keys(KIND_FORMS)) assert.ok(KIND_CUTS[id] && KIND_IRISES[id], id);
    for (const name of Object.values(KIND_CUTS)) assert.ok(EYE_CUTS[name], name);
    for (const name of Object.values(KIND_EYEBALLS)) assert.ok(EYEBALLS[name], name);
    for (const name of Object.values(KIND_LASHES)) assert.ok(LASHES[name], name);
    for (const [pupil, iris, size] of Object.values(KIND_IRISES)) assert.ok(PUPILS[pupil] && IRIS_SIZES[iris] && PUPIL_SIZES[size]);
    const seen = KINDS.map((species) => irisOf({ species }).iris);
    assert.ok(seen.filter((iris) => iris > 1.2).length > 2 && seen.filter((iris) => iris < 0.9).length > 4, 'some without any white, some with');
    const shapes = Object.values(KIND_IRISES).map(([pupil]) => pupil);
    assert.ok(shapes.filter((pupil) => pupil === 'round').length > shapes.length / 2 && shapes.includes('slit') && shapes.includes('oval'), 'round is the usual, some are like a cat');
    assert.equal(eyeCutOf({ species: 'nobody' }), EYE_CUTS.almond);
    assert.equal(eyeballOf({ species: 'glutnase', look: { eyeball: 'ball' } }), EYEBALLS.ball);
});

test('eyes: what a dragon has of its own comes before its kind, a light iris has an oval pupil', () => {
    assert.deepEqual(irisOf({ species: 'echohorn', look: { iris: 'amber' } }).pupil[2], PUPILS.oval[2]);
    assert.deepEqual(irisOf({ species: 'echohorn', look: { pupils: 'round', pupilSize: 'middle', irisSize: 'small' } }), { iris: IRIS_SIZES.small, pupil: PUPILS.round });
    for (const species of KINDS) { const { iris, pupil } = irisOf({ species }); assert.ok(pupil[0] * 0.86 < iris && pupil[1] <= 0.8, `${species}: the pupil lies in the iris`); }
});

test('eyes: the balls stay as round as they are made, at every age', () => {
    for (const species of ['frostling', 'pilzhuetchen', 'glutnase', 'perlenauge']) for (const growth of [0, 0.6, 1, 2]) {
        const dragon = { species, look: null, seed: 3 }, form = seated(formOf(`${species}-coarse`), dragon, growth), net = madeOf(form, dragon, growth), eye = eyeOf({ ...form.rig.sockets.eyeL, size: eyesFor(form.rig, dragon, growth).size, form: eyeballOf(dragon) });
        const points = leftBall(net), at = (list, i) => [...list.subarray(i * 3, i * 3 + 3)], first = sub(at(net.positions, points[0]), at(net.made, points[0]));
        assert.ok(points.length > 20);
        for (const i of points) {
            assert.ok(Math.hypot(...sub(sub(at(net.positions, i), at(net.made, i)), first)) < 1e-5, `${species} ${growth}: carried along whole`);
            const off = sub(at(net.made, i), eye.middle), [ahead, ...beside] = eye.axes.map((axis, k) => dot(off, axis) / eye.form[k] / eye.half), far = Math.hypot(ahead, ...beside);
            assert.ok(far < BALL + 1e-4 && (far > BALL - 1e-4 || ahead < far * 0.54), 'round where it is seen');
        }
    }
});

test('eyes: the skin has no gap round its lids and lies over the balls everywhere', () => {
    for (const species of KINDS) for (const net of [`${species}-coarse`, species]) for (const growth of net === species ? [0.6] : [0, 1]) {
        const dragon = { species, look: null, seed: 3 }, form = seated(formOf(net), dragon, growth), made = madeOf(form, dragon, growth), told = `${net} ${growth}`, count = form.surface.pieces.length;
        const at = (i) => [...made.positions.subarray(i * 3, i * 3 + 3)], isLid = (i) => i >= made.sewn.from && made.rough[i] >= 0 && made.rough[i] < 1.5;
        const { index, positions } = form.surface, ends = new Map(), whole = new Set(), lids = [], edges = new Set(); // places as numbers: what lies in one place has one
        const known = new Map(), place = (list, i, name) => { const own = `${name}${i}`; if (!known.has(own)) known.set(own, placed(list, i, name)); return known.get(own); };
        const placed = (list, i, name) => { const [x, y, z] = list.subarray(i * 3, i * 3 + 3), near = [0, 1, 2].map((k) => Math.round([x, y, z][k] * 2e4)); for (const dx of [0, -1, 1]) for (const dy of [0, -1, 1]) for (const dz of [0, -1, 1]) { const found = ends.get(`${name} ${near[0] + dx} ${near[1] + dy} ${near[2] + dz}`); if (found !== undefined) return found; } ends.set(`${name} ${near.join(' ')}`, ends.size); return ends.size - 1; };
        const key = (i) => place(made.positions, i, 'made'), inNet = (i) => place(positions, i, 'net');
        for (let k = 0; k < index.length; k++) whole.add(`${inNet(index[k])}|${inNet(index[k - (k % 3) + ((k + 1) % 3)])}`);
        for (let k = 0; k < made.index.length; k += 3) {
            const three = [made.index[k], made.index[k + 1], made.index[k + 2]];
            if (three.every(isLid)) lids.push(three); else if (three.every((i) => i < count)) three.forEach((a, n) => edges.add(`${key(a)}|${key(three[(n + 1) % 3])}`));
        }
        const own = new Map(lids.flatMap((three) => three.map((a, n) => [`${key(a)}|${key(three[(n + 1) % 3])}`, [a, three[(n + 1) % 3]]])));
        assert.ok(lids.length > 60, told);
        for (const [edge, two] of own) {
            const [a, b] = edge.split('|'), [from, to] = two.map((i) => made.sewn.of[i - made.sewn.from][0][0]);
            if (a !== b) assert.ok(own.has(`${b}|${a}`) || edges.has(`${b}|${a}`) || !whole.has(`${inNet(to)}|${inNet(from)}`), `${told}: sewn to its neighbour, but where the skin itself ends, at the lips`);
        }
        // from the middle of a ball outwards first comes the ball, then skin
        const balls = leftBall(made), eye = eyeOf({ ...form.rig.sockets.eyeL, size: eyesFor(form.rig, dragon, growth).size, form: eyeballOf(dragon) }), carry = sub(at(balls[0]), [...made.made.subarray(balls[0] * 3, balls[0] * 3 + 3)]), middle = eye.middle.map((value, k) => value + carry[k]);
        for (const i of balls) {
            const ray = sub(at(i), middle);
            let least = Infinity;
            for (const three of lids) if (three[0] < made.sewn.from + made.sewn.of.length / 2) { // of the same side
                const [a, b, c] = three.map((one) => sub(at(one), middle)), one = sub(b, a), two = sub(c, a), p = cross(ray, two), whole = dot(one, p), u = -dot(a, p) / whole, q = cross(a, one), v = -dot(ray, q) / whole, far = -dot(two, q) / whole;
                if (u > -1e-6 && v > -1e-6 && u + v < 1 + 1e-6 && far > 0) least = Math.min(least, far);
            }
            assert.ok(least > 0.985, `${told}: skin over the ball, ${least.toFixed(3)}`);
        }
    }
});

test('eyes: the sun shines in them on its own side, always where it is seen', () => {
    for (const view of [[1, 0.1, 0], [0.6, 0.2, 0.8], [0, 0, 1], [0.3, 0.4, -1]]) for (const light of [[-0.45, 0.6, 0.66], [0.86, 0.22, 0.36], [0, 1, 0], [-1, -0.5, 0.2]]) {
        const [x, y] = glintOf(view, light, true);
        assert.ok(Math.hypot(x, y) < 0.47 && y > 0.1);
    }
    const [left] = glintOf([0, 0, 1], [-1, 1, 1], true), [right] = glintOf([0, 0, 1], [1, 1, 1], true);
    assert.ok(left > 0 && right < 0 && Math.abs(left + right) < 1e-9);
    assert.ok(glintOf([0, 0, 1], [0, -1, 1])[1] < 0, 'a fire on the ground shines from below');
    assert.ok(Math.hypot(...glintOf([0, 0, 1], [0, 0, 1])) < 1e-9);
});

test('eyes: their lights stay where they are in the picture and upright while the head nods or lies on its side', () => {
    for (const turn of [0, 0.4, -0.7, 1.5, 3]) {
        const c = Math.cos(turn), s = Math.sin(turn), upright = uprightOf([0, 0, 1], [s, c, 0]), [x, y] = besideHead([0.2, 0.3], upright); // seen from ahead; [s, c, 0]: what is up, for a head that lies aside by so much
        const right = -x; // as its head sees it
        assert.ok(Math.abs(c * right - s * y + 0.2) < 1e-9 && Math.abs(s * right + c * y - 0.3) < 1e-9, `${turn}`);
    }
});

test('eyes: a low sun shines golden in them, a high one white', () => {
    const [low, high] = [[0.86, 0.22, 0.36], [-0.45, 0.6, 0.66]].map(sunToneOf);
    assert.ok(low[2] < 0.7 && high[2] > 0.9 && low[0] === high[0]);
});

test('eyes: they mirror the land of their dragon', () => {
    for (const { id, category } of SPECIES) assert.equal(reflectionsOf({ species: id }), REFLECTIONS[category], id);
    assert.equal(reflectionsOf({ species: 'frostling' }, 'desert'), REFLECTIONS.desert);
});

test('eyes: a hunter has them ahead, one that is hunted at its sides, a crocodile on top', () => {
    const seen = new Set(KINDS.map((species) => eyeSeatOf({ species }).side));
    assert.equal(seen.size, Object.keys(EYE_SEATS).length, 'some of each');
    for (const species of KINDS) {
        const { rig, surface } = formOf(`${species}-coarse`), [hunter, grazer, domed] = [{ eyeSeat: 'hunter', eyeDome: 'flat' }, { eyeSeat: 'grazer', eyeDome: 'flat' }, { eyeSeat: 'keen', eyeDome: 'domed' }].map((look) => seatedIn(rig, surface, { species, look }, 1).sockets.eyeL), { at, to } = rig.sockets.eyeL;
        assert.ok(hunter.to[0] > to[0] && grazer.to[0] < to[0], species);
        assert.ok(hunter.at[2] > 0.02 && grazer.at[2] > hunter.at[2] - 0.02 && domed.at[1] > at[1] + 0.03 && domed.seat[1] < domed.at[1], species);
        for (const growth of [0, 0.5, 1]) for (const eyeSeat of [undefined, ...Object.keys(EYE_SEATS)]) {
            const dragon = { species, look: { eyeSeat } }, { size } = eyesFor(rig, dragon, growth), half = EYE_SIZE * size, eye = seatedIn(rig, surface, dragon, size).sockets.eyeL, apart = eye.at[2] / half - eye.to[0];
            assert.ok(apart > EYES_APART[0] - 0.12 && apart < EYES_APART[1] + 0.35, `${species} ${eyeSeat} ${growth}: ${apart.toFixed(2)} eyes between its eyes`);
        }
    }
    assert.ok(Object.values(EYE_DOMES).every((one) => one.length === 3));
});
