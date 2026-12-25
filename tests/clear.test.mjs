import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync, readFileSync } from 'node:fs';
import { MATERIALS, enough, gather, spend, validMaterials } from '../src/care/materials.js';
import { INSIDE, cameraOn } from '../src/base/world/flight.js';
import { flightIn } from '../src/base/world/framing.js';
import { besideOf, homesIn, pieceIn, restingAt, solidOf, thingsIn } from '../src/base/world/room.js';
import { TALL, depthIn } from '../src/base/world/spots.js';
import { extentsOf } from '../src/dragons/extents.js';
import { lying } from '../src/space/solids.js';
import { dailyHits, dailyPieces, littered, strikeDaily, validDaily } from '../src/clear/daily.js';
import { allHits, hitsLeft, stateOf, strike, validHits } from '../src/clear/heap.js';
import { GONE_AFTER, crumbs, pile, shaken } from '../src/clear/loose.js';
import { LONGEST, LONGEST_ANSWER, drawQuestion } from '../src/clear/question.js';
import { DISCOVERIES, ROOMS } from '../src/data/base.js';
import { GROWS, HEAPS_IN, RUBBLE, SPOTS } from '../src/data/rubble.js';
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
        const world = WORLDS[view], depth = depthIn(numbersOf(world.picture.deep), world.picture), daily = name.endsWith('daily');
        const placed = pieces.map((piece) => ({ piece, shape: SHAPES[piece.kind], ...pieceIn(world, piece, RUBBLE[piece.kind].high, SHAPES[piece.kind], depth) }));
        const others = daily ? [...homesIn(world, depth).map((home) => restingAt(home)), thingsIn(world)] : [];
        for (const [i, one] of placed.entries()) {
            for (const [k, other] of others.entries()) if (other.length) assert.ok(gapBetween([solidOf(one)], other) > -0.02, `${name}: ${one.piece.kind} at ${one.piece.x} in ${k}: ${gapBetween([solidOf(one)], other).toFixed(2)}`);
            const rest = placed.filter((other) => other.piece.x !== one.piece.x).map((other) => solidOf(other));
            assert.ok(gapBetween([solidOf(one)], rest) > 0, `${name}: ${one.piece.kind} at ${one.piece.x} touches another one`);
            const tall = TALL * 0.68, long = extentsOf(1, 'stand').long * tall, stands = besideOf(one, long, tall, rest);
            assert.ok(gapBetween([lying(stands.at, long, tall * 0.3)], rest) > 0, `${name}: no room to work at ${one.piece.kind}, ${one.piece.x}`);
            for (const aspect of [360 / 780, 0.75, 1.6, 780 / 360]) {
                const { eye, target, fov } = cameraOn(flightIn(world, aspect), INSIDE), seen = project(camera({ eye, target, fovY: (fov * Math.PI) / 180, aspect }), [one.at[0] + Math.sign(one.at[0]) * one.width * 0.4, one.at[1] + one.high / 3, one.at[2]]);
                assert.ok(Math.abs(seen.x) < 1 && Math.abs(seen.y) < 0.95, `${name}: ${one.piece.kind} at ${one.piece.x}, window ${aspect.toFixed(2)}: ${seen.x.toFixed(2)}, ${seen.y.toFixed(2)}`);
            }
        }
    }
});

test('what comes loose trembles, throws crumbs that fall, and is gone in the end', () => {
    assert.equal(shaken(-1), 0);
    assert.ok(Math.max(...[0.02, 0.05, 0.1].map((at) => Math.abs(shaken(at)))) > 0.01 && shaken(1) === 0);
    assert.ok(crumbs(0.1).length > crumbs(0.1, 0, false).length);
    assert.deepEqual(crumbs(5), []);
    for (const { y, size, faded } of crumbs(0.8, 3)) assert.ok(y >= 0 && size > 0 && faded >= 0 && faded <= 1);
    assert.deepEqual([pile(0.1), pile(GONE_AFTER)], [1, 0]);
});

test('every year and subject has questions with two to five different answers, one of them right, and the right one is not told by its place', () => {
    const random = seeded(11), places = [0, 0, 0, 0, 0];
    for (const subject of ['math', 'german', 'english', 'italian']) for (let grade = 1; grade <= 13; grade++) for (let i = 0; i < 40; i++) {
        const many = 2 + (i % 4), { text, answers, right, shown } = drawQuestion({ subject, grade, random, many });
        assert.ok(text.length <= LONGEST + 6, text);
        assert.ok(answers.length >= 2 && answers.length <= many && new Set(answers).size === answers.length, `${text}: ${answers}`);
        assert.ok(right >= 0 && answers.every((one) => one.length <= LONGEST_ANSWER), `${text}: ${answers}`);
        if (shown) { assert.ok(shown.includes(answers[right])); if (answers.length === 5) places[right] += 1; assert.equal(answers.length, many, text); }
    }
    assert.ok(Math.max(...places) < 2 * Math.min(...places), places.join());
});
