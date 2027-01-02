import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { MATERIALS, enough, gather, spend, validMaterials } from '../src/care/materials.js';
import { INSIDE, cameraOn } from '../src/base/world/flight.js';
import { flightIn } from '../src/base/world/framing.js';
import { besideOf, homesIn, pieceIn, restingAt, solidOf, standsIn, thingsIn } from '../src/base/world/room.js';
import { TALL, beside, coveredBy, depthIn, hiddenShare, sharedBy, withRims } from '../src/base/world/spots.js';
import { THICK, bodiesOf, standing } from '../src/base/world/walk.js';
import { extentsOf } from '../src/dragons/extents.js';
import { lying } from '../src/space/solids.js';
import { coat } from '../src/clear/coat.js';
import { dailyHits, dailyPieces, littered, strikeDaily, validDaily } from '../src/clear/daily.js';
import { allHits, hitsLeft, stateOf, strike, validHits } from '../src/clear/heap.js';
import { GONE_AFTER, crumbs, pile, shaken } from '../src/clear/loose.js';
import { LONGEST, LONGEST_ANSWER, drawQuestion } from '../src/clear/question.js';
import { check } from '../src/tasks/tasks.js';
import { DISCOVERIES, ROOMS } from '../src/data/base.js';
import { COATS, GROWS, HEAPS_IN, RUBBLE, SPOTS } from '../src/data/rubble.js';
import { WORLDS } from '../src/data/worlds.js';
import { camera, project } from '../src/scene3d/maths.js';
import { gapBetween } from '../src/space/gap.js';
import { seeded } from './seeded.mjs';

const numbersOf = (deep) => JSON.parse(readFileSync(new URL(`../public/art/deep/${deep}.json`, import.meta.url)));
const REEDS = 306 / 399;
const SHAPES = { 'boulder-1': 340 / 214, 'boulder-2': 230 / 320, 'boulder-3': 320 / 262, log: 340 / 150, crystal: 300 / 290, reeds: REEDS };

test('the purse only holds what there is, never less than nothing, and pays all of a price or nothing', () => {
    const none = { stone: 0, wood: 0, crystal: 0, fibre: 0 };
    for (const broken of [null, 7, 'x', [], { stone: -3, wood: 1.5, crystal: 'a', gold: 9 }]) assert.deepEqual(validMaterials(broken), none);
    const purse = gather(gather(null, { stone: 2 }), { stone: 1, wood: 4, gold: 2 });
    assert.deepEqual(purse, { ...none, stone: 3, wood: 4 });
    assert.ok(enough(purse, { stone: 3 }) && !enough(purse, { stone: 3, fibre: 1 }));
    assert.deepEqual(spend(purse, { stone: 3, wood: 1 }), { ...none, wood: 3 });
    assert.equal(spend(purse, { crystal: 1 }), purse);
});

test('a piece cracks, comes away and gives what it is made of, once', () => {
    const pieces = [{ id: 'a', kind: 'boulder-1' }, { id: 'b', kind: 'log' }];
    assert.equal(allHits(pieces), 3);
    const first = strike(pieces, {}, 'a'), second = strike(pieces, first.hits, 'a');
    assert.deepEqual([stateOf(pieces[0], {}), stateOf(pieces[0], first.hits), stateOf(pieces[0], second.hits)], ['whole', 'cracked', 'gone']);
    assert.deepEqual([first.gives, second.gives], [null, { stone: 2 }]);
    assert.equal(strike(pieces, second.hits, 'a').gives, null);
    assert.equal(strike(pieces, second.hits, 'nothing').hits, second.hits);
    assert.equal(hitsLeft(pieces, second.hits), 1);
    assert.deepEqual(validHits(pieces, { a: 9, b: -1, c: 1 }), { a: 2 });
    assert.deepEqual(validHits(pieces, 3), { a: 2, b: 1 });
    assert.deepEqual(validHits(pieces, 'x'), {});
});

test('every kind of rubble has its pictures and gives something of the purse', () => {
    for (const [kind, { hits, gives, high, name, art }] of Object.entries(RUBBLE)) {
        if (art) assert.ok(hits === 1 && existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
        else for (const look of ['', '-cracked', '-rest']) assert.ok(existsSync(new URL(`../public/art/clear/${kind}${look}.webp`, import.meta.url)), kind + look);
        assert.ok(hits >= 1 && hits <= 2 && high > 0 && name);
        assert.ok(Object.entries(gives).length && Object.entries(gives).every(([what, many]) => MATERIALS.includes(what) && many > 0), kind);
    }
    for (const { id } of DISCOVERIES) assert.equal(new Set(HEAPS_IN[id].map((piece) => piece.id)).size, HEAPS_IN[id].length, id);
    for (const kinds of Object.values(GROWS)) assert.ok(kinds.every((kind) => RUBBLE[kind]));
});

test('from day to day something else lies there, all day long the same, and nothing of yesterday', () => {
    const days = Array.from({ length: 60 }, (_, day) => dailyPieces('cave-fire', 'cave-fire', 20000 + day));
    assert.deepEqual(days[3], dailyPieces('cave-fire', 'cave-fire', 20003));
    const many = days.reduce((sum, one) => sum + one.length, 0) / days.length;
    assert.ok(many > 1 && many < 1.8, `${many} a day`);
    assert.ok(days.some((one) => !one.length) && days.some((one) => one.length === 2));
    assert.ok(days.every(([one, two]) => !two || one.kind !== two.kind), 'two pieces are of two kinds');
    const caverns = ['cave-ice', 'cave-forest', 'nests', 'cave-mountain'], quiet = days.filter((_, day) => caverns.every((view) => !dailyPieces(view, view, 20000 + day).length));
    assert.ok(quiet.length < 5, `on ${quiet.length} of 60 days nothing lies anywhere`);
    assert.deepEqual(dailyPieces('x', 'nowhere', 1), []);
    const pieces = days.find((one) => one.length), book = strikeDaily(validDaily(null, 5), 'nest', pieces, pieces[0].id);
    assert.equal(dailyHits(book, 'nest', pieces)[pieces[0].id], 1);
    assert.deepEqual(validDaily(book, 5), book);
    assert.deepEqual(validDaily(book, 6), { day: 6, hits: {} });
    assert.ok(littered(validDaily(null, 5), 'nest', pieces));
});

test('no piece lies in a dragon, in a thing or in another piece, and every one is seen in a window of any shape', () => {
    const views = new Map([...ROOMS.filter((room) => SPOTS[room.view]).map(({ view }) => [`${view}, daily`, [view, SPOTS[view].flatMap((spot) => (GROWS[view] ?? GROWS.any).map((kind) => ({ ...spot, kind, small: 0.62 })))]]),
        ...DISCOVERIES.map(({ id, room }) => [id, [ROOMS.find((one) => one.id === room).view, HEAPS_IN[id]]])]);
    for (const [name, [view, pieces]] of views) {
        const world = WORLDS[view], depth = depthIn(numbersOf(`${world.picture.deep}-wide`), world.picture), daily = name.endsWith('daily');
        const placed = pieces.map((piece) => ({ piece, shape: SHAPES[piece.kind], ...pieceIn(world, piece, RUBBLE[piece.kind].high, SHAPES[piece.kind], depth) }));
        const homes = homesIn(world, depth), rimmed = withRims(depth, homes.flatMap(({ nest }) => nest ?? [])), others = daily ? [...homes.map((home) => restingAt(home)), thingsIn(world)] : [];
        for (const [i, one] of placed.entries()) {
            for (const [k, other] of others.entries()) if (other.length) assert.ok(gapBetween([solidOf(one)], other) > -0.02, `${name}: ${one.piece.kind} at ${one.piece.x} in ${k}: ${gapBetween([solidOf(one)], other).toFixed(2)}`);
            const rest = placed.filter((other) => other.piece.x !== one.piece.x).map((other) => solidOf(other));
            assert.ok(gapBetween([solidOf(one)], rest) > 0, `${name}: ${one.piece.kind} at ${one.piece.x} touches another one`);
            const tall = TALL * 0.68, long = extentsOf(1, 'stand').long * tall, hidden = (at) => hiddenShare(world.picture, rimmed, at, long, tall), things = daily ? standsIn(world, depth) : {}, still = [...rest, ...others.flat(), ...bodiesOf(things)];
            const heaps = placed.filter((other) => other.piece.x !== one.piece.x).map(({ at, high, width }) => ({ at, tall: high, wide: width / high }));
            const px = ({ at: [x, y, z], tall: high, wide }) => ({ wide, x: x / (world.picture.eye[2] - z), y: (world.picture.eye[1] - y) / (world.picture.eye[2] - z), height: high / (world.picture.eye[2] - z) });
            const behind = (at, all) => coveredBy(px({ at, tall }), all.filter((thing) => thing.at[2] > at[2]).map(px), long / tall, 2 * THICK), stands = besideOf(one, long, tall, still, (at) => hidden(at) + behind(at, [...standing(things), ...heaps]));
            assert.ok(gapBetween([lying(stands.at, long, tall * 0.3)], still) > 0, `${name}: no room to work at ${one.piece.kind}, ${one.piece.x}`);
            const { front } = world.flight, comes = lying(front, extentsOf(1, 'stand').long * TALL, TALL * 0.3);
            if (daily) assert.ok(one.at[2] < front[2] && gapBetween([solidOf(one)], [comes]) > 0, `${name}: ${one.piece.kind} at ${one.piece.x} lies in or before the dragon that comes to the child`);
            if (daily) assert.ok(hidden(stands.at) < 0.2, `${name}: who works at ${one.piece.kind}, ${one.piece.x} is hidden: ${hidden(stands.at).toFixed(2)}`);
            for (const [what, all, most] of [['a thing', standing(things), 0.1], ['another piece', heaps, 0.45]]) assert.ok(behind(stands.at, all) < most, `${name}: who works at ${one.piece.kind}, ${one.piece.x} stands behind ${what}: ${behind(stands.at, all).toFixed(2)}`);
            for (const aspect of [360 / 780, 0.75, 1.6, 780 / 360]) {
                const { eye, target, fov } = cameraOn(flightIn(world, aspect), INSIDE), seen = project(camera({ eye, target, fovY: (fov * Math.PI) / 180, aspect }), [one.at[0] + Math.sign(one.at[0]) * one.width * 0.4, one.at[1] + one.high / 3, one.at[2]]);
                assert.ok(Math.abs(seen.x) < 1 && Math.abs(seen.y) < 0.95, `${name}: ${one.piece.kind} at ${one.piece.x}, window ${aspect.toFixed(2)}: ${seen.x.toFixed(2)}, ${seen.y.toFixed(2)}`);
            }
        }
    }
});

test('who stands right before a rock counts as hidden by it, with a little room behind it does not, and the ground under its feet hides nobody', () => {
    const picture = { eye: [0, 2.6, 4.4], fov: 58, horizon: 0.5 }, at = [0, 0, -2], away = 6.4, tall = TALL * 0.68, share = (behind) => hiddenShare(picture, () => away + behind, at, 1, tall);
    assert.ok(share(0.1) > 0.6 && share(0.4) === 0);
    assert.equal(hiddenShare(picture, (x, y) => (y > 0.82 ? away - 0.1 : 20), at, 1, tall), 0);
    const ice = WORLDS['cave-ice'], depth = depthIn(numbersOf(`${ice.picture.deep}-wide`), ice.picture);
    assert.ok(hiddenShare(ice.picture, depth, [-1.05, 0.33, -2.25], 1.1, tall) > 0.15, 'at the foot of a nest\'s rock only its head and its feet were seen');
});

test('the front rim of a nest hides who stands behind it, its opening and what is beside it do not; who stands beside a mate covers nothing of it', () => {
    const nest = { x: 0.5, lip: 0.7, half: 0.1 }, far = () => 10, rimmed = withRims(far, [nest]);
    assert.ok(rimmed(0.5, 0.72) < 10 && rimmed(0.5, 0.69) === 10 && rimmed(0.7, 0.72) === 10 && rimmed(0.5, 0.9) === 10);
    const box = (x, height = 100) => ({ x, y: 200, height });
    assert.equal(sharedBy(box(0), box(0), 0.8), 1);
    assert.equal(sharedBy(box(0), box(80), 0.8), 0);
    assert.ok(Math.abs(sharedBy(box(0), box(40), 0.8) - 0.5) < 1e-9 && sharedBy(box(0, 200), box(0), 0.8) === 1);
});

test('what comes loose trembles, throws crumbs that fall, and is gone in the end', () => {
    assert.equal(shaken(-1), 0);
    assert.ok(Math.max(...[0.02, 0.05, 0.1].map((at) => Math.abs(shaken(at)))) > 0.01 && shaken(1) === 0);
    assert.ok(crumbs(0.1).length > crumbs(0.1, 0, false).length);
    assert.deepEqual(crumbs(5), []);
    for (const { y, size, faded } of crumbs(0.8, 3)) assert.ok(y >= 0 && size > 0 && faded >= 0 && faded <= 1);
    assert.deepEqual([pile(0.1), pile(GONE_AFTER)], [1, 0]);
});

test('every year and subject has questions: a number is written, words are picked out of two to five, and the right one is not told by its place', () => {
    const random = seeded(11), places = [0, 0, 0];
    let written = 0;
    for (const subject of ['math', 'german', 'english', 'italian']) for (let grade = 1; grade <= 13; grade++) for (let i = 0; i < 40; i++) {
        const many = 2 + (i % 4), { text, entry, answers, right, shown, task } = drawQuestion({ subject, grade, random, many });
        assert.ok(text.length <= LONGEST + 6, text);
        if (entry) {
            written += 1;
            assert.ok(check(task, entry.numbers.map((number) => number.replace(/\u00a0/g, ''))) && shown && !answers.length, text);
            continue;
        }
        assert.ok(answers.length >= 2 && answers.length <= many && new Set(answers).size === answers.length, `${text}: ${answers}`);
        assert.ok(right >= 0 && answers.every((one) => one.length <= LONGEST_ANSWER), `${text}: ${answers}`);
        if (answers.length === 3) places[right] += 1;
    }
    assert.ok(written > 400, String(written));
    assert.ok(Math.max(...places) < 2 * Math.min(...places), places.join());
});

test('a question may be about something painted or drawn, where that can be shown', () => {
    const random = seeded(12), asks = (subject, grade, shown) => Array.from({ length: 200 }, () => drawQuestion({ subject, grade, random, many: 3, shown }));
    for (const [subject, grade, key] of [['math', 1, 'seen'], ['math', 3, 'seen'], ['german', 1, 'picture'], ['english', 3, 'picture'], ['italian', 4, 'picture']]) {
        const about = asks(subject, grade, () => true).filter(({ task }) => task[key]);
        assert.ok(about.length > 5, `${subject} ${grade}: ${about.length}`);
        for (const { text, entry, answers, right, task } of about) assert.ok(text.length <= LONGEST && (entry || answers[right] === task.answer), text);
        assert.ok(asks(subject, grade).every(({ task }) => !task.picture && !task.seen), subject);
    }
});

test('in a cavern without moss a piece has other colours: the stone its own, the moss those of what lies there', () => {
    const points = [150, 145, 140, 255, 90, 120, 50, 200], { own, moss } = COATS['cave-fire'];
    const [stone, grown] = [coat([...points], COATS['cave-fire']).slice(0, 4), coat([...points], COATS['cave-fire']).slice(4)];
    assert.deepEqual(stone, [150 * own[0], 145 * own[1], 140 * own[2], 255]);
    assert.ok(grown[0] > grown[1] && grown[1] > grown[2] && grown[3] === 200, 'no green is left');
    assert.ok(moss.every((one) => one < 1));
    for (const [view, colours] of Object.entries(COATS)) {
        assert.ok(SPOTS[view], view);
        assert.ok(coat([250, 250, 250, 255, 180, 250, 100, 255], colours).every((one) => one <= 255));
    }
});

test('the bubble with the question is seen, whichever style sheet comes last', () => {
    const [clear, world] = ['clear/clear.css', 'base/world/world.css'].map((name) => readFileSync(new URL(`../src/${name}`, import.meta.url), 'utf8'));
    assert.match(world, /\.world > :is\(\.world-bubble[^{]*\{ opacity: 0; visibility: hidden;/); // two classes: it needs three to be seen
    assert.match(clear, /:is\(\.world, \.garden\) > \.world-bubble\.clear-ask \{[^}]*opacity: 1;[^}]*visibility: visible;/);
});

test('who stands half beside the window is half seen', () => {
    assert.equal(beside({ x: 180, height: 100 }, 0.8, 360), 0);
    assert.equal(beside({ x: 0, height: 100 }, 0.8, 360), 0.5);
    assert.equal(beside({ x: 360, height: 100 }, 0.8, 360), 0.5);
    assert.equal(beside({ x: -200, height: 100 }, 0.8, 360), 1);
});
