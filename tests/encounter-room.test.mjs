// The meeting places as they are in the data: with their bodies (src/encounter/room.js) nothing stands in anything else.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLACES, STAGE } from '../src/data/meetings.js';
import { EXTENTS } from '../src/data/extents.js';
import { extentsOf } from '../src/dragons/extents.js';
import { bodyOf, dragonBody, feetOf, roleOf, roomFor, wayRound, wishedOf } from '../src/encounter/room.js';
import { hopAlong, hopAt, pieceOf, secondsAlong } from '../src/encounter/way.js';
import { facingOn } from '../src/scene3d/facing.js';
import { gap, gapBetween } from '../src/space/gap.js';
import { box, posed } from '../src/space/solids.js';

// width by height of the pictures in public/art/ (a test loads no pictures)
const SHAPE = { 'adventure/snow-bush': 1, 'adventure/snow-fir': 1, 'adventure/snow-rock': 1, 'encounter/berry-bush': 350 / 261, 'encounter/berry-tub': 350 / 354, 'encounter/bush': 344 / 241, 'encounter/cactus': 231 / 460, 'encounter/cloud-high': 330 / 300, 'encounter/cloud-wide': 384 / 226, 'encounter/flowers': 348 / 259, 'encounter/grass': 363 / 340, 'encounter/haystack': 401 / 320, 'encounter/reeds': 306 / 399, 'encounter/rock': 329 / 285, 'encounter/rock-fire': 329 / 285, 'encounter/rock-sand': 329 / 285, 'encounter/sand': 384 / 225, 'encounter/spikes-fire': 384 / 286, 'encounter/spikes-fire-slim': 245 / 286, 'encounter/well': 320 / 330, 'garden/plant-1': 283 / 420, 'garden/plant-2': 257 / 420, 'garden/plant-3': 327 / 420, 'garden/plant-4': 388 / 420, 'sprites/fence': 1, 'sprites/tree-apple': 1, 'sprites/tree-blossom': 1, 'sprites/tree-fir': 1, 'sprites/tree-linden': 1, 'sprites/tree-oak': 1, 'sprites/tree-poplar': 1, 'sprites/tree-spruce': 1 };
const TALL = 2, GROWN = dragonBody(extentsOf(1), TALL), WINDOWS = { phone: { left: -1.8, right: 1.8 }, wide: { left: -5.5, right: 5.5 } }, PAINTED = 7;

function stand(id, window, deep) {
    const place = PLACES[id], lists = { hides: place.hides, cards: place.cards, flat: deep ? [] : place.flat };
    const things = Object.entries(lists).flatMap(([list, cards]) => cards.map((card) => {
        const wide = card.height * SHAPE[card.art];
        return { art: card.art, role: roleOf(card, list), x: wishedOf(card, wide, window, PAINTED, STAGE.eye[2]), z: card.z, wide, tall: card.height };
    }));
    const stones = (place.stones ?? []).map((stone) => box([stone.x, 0, stone.z], [stone.wide, 0.3, 0.9]));
    const feet = [[0, 0, 0], STAGE.far].flatMap((at) => posed(feetOf(TALL), [at[0], stones.length ? 0.3 : 0, at[2]]));
    const room = roomFor(things, [...stones, ...feet], GROWN);
    return { things, fixed: [...stones, ...feet], ...room, solids: [...stones, ...feet, ...room.bodies] };
}

test('every picture of a meeting place has its extent, and every card its role', async () => {
    const { BLOOMS } = await import('../src/data/meetings.js');
    for (const [id, place] of Object.entries(PLACES)) for (const hide of place.hides) assert.ok(!BLOOMS.includes(hide.art), `: a hide that is gone while snow lies would leave the dragon without its hiding place`);
    for (const [id, place] of Object.entries(PLACES)) for (const list of ['hides', 'cards', 'flat']) for (const card of place[list]) {
        assert.ok(EXTENTS[card.art], `${id}: ${card.art} has no extent in src/data/extents.js`);
        assert.ok(SHAPE[card.art], `${id}: ${card.art} is missing in this test's shapes`);
        assert.ok(['hide', 'feet', 'card', 'edge', 'seam', 'flat'].includes(roleOf(card, list)));
    }
    assert.equal(roleOf({ art: 'x', x: 0.2, z: 0.22, height: 0.3 }, 'cards'), 'feet');
    assert.equal(roleOf({ art: 'x', side: 1, z: 2.2, height: 0.8 }, 'cards'), 'edge');
    assert.equal(roleOf({ art: 'x', seam: 1, z: 2, height: 1 }, 'flat'), 'seam');
});

test('in every place nothing stands in anything else, the hides and one thing before the feet are there', () => {
    for (const id of Object.keys(PLACES)) for (const [name, window] of Object.entries(WINDOWS)) for (const deep of [true, false]) {
        const { things, spots, fixed } = stand(id, window, deep), where = `${id}, ${name}${deep ? ', painting with depth' : ''}`;
        things.forEach((thing, n) => { if (thing.role === 'hide') assert.ok(spots[n], `${where}: a hide is missing`); });
        if (things.some((thing) => thing.role === 'feet')) assert.ok(things.some((thing, n) => thing.role === 'feet' && spots[n]), `${where}: nothing stands before the feet`);
        const bodies = things.map((thing, n) => spots[n] && posed(bodyOf(thing.art, thing.wide, thing.tall), [spots[n].x, 0, spots[n].z]));
        for (let a = 0; a < things.length; a++) {
            if (!bodies[a]) continue;
            assert.ok(gapBetween(bodies[a], fixed) >= -1e-9, `${where}: ${things[a].art} (${things[a].role}) stands in a stone or in the dragon's feet`);
            for (let b = a + 1; b < things.length; b++) {
                if (!bodies[b] || (EXTENTS[things[a].art].soft && EXTENTS[things[b].art].soft)) continue;
                assert.ok(gapBetween(bodies[a], bodies[b]) >= -1e-9, `${where}: ${things[a].art} (${things[a].role}) stands in ${things[b].art} (${things[b].role})`);
            }
        }
    }
});

test('a hide moves little, and behind each the whole dragon finds room, sideways and looking to the middle', () => {
    for (const id of Object.keys(PLACES)) {
        const { things, spots, solids, hiding } = stand(id, WINDOWS.phone, true), hides = things.map((thing, n) => [thing, spots[n]]).filter(([thing]) => thing.role === 'hide');
        assert.equal(hiding.length, hides.length);
        hides.forEach(([thing, spot], n) => {
            assert.ok(Math.hypot(spot.x - thing.x, spot.z - thing.z) <= 0.3 + 1e-9, `${id}: a hide moved farther than 0.3`);
            assert.ok(gapBetween(posed(GROWN, hiding[n], thing.x < 0 ? 0 : Math.PI), solids) >= -1e-9, `${id}: the dragon stands in something behind ${thing.art}`);
            assert.ok(hiding[n][2] < spot.z && hiding[n][2] > spot.z - 1.6 && Math.abs(hiding[n][0] - spot.x) < 1.2, `${id}: it hides behind ${thing.art}, not somewhere else`);
            assert.ok(Math.abs(hiding[n][0]) < Math.abs(spot.x), `${id}: it peeps out towards the middle`);
        });
    }
});

test('the bodies: a bush is round, reeds are a thin row, a tree is its trunk; the dragon stands on its feet only', () => {
    const [bush] = bodyOf('encounter/bush', 2, 1.5), [reeds] = bodyOf('encounter/reeds', 1, 1.3), [oak] = bodyOf('sprites/tree-oak', 6, 6);
    assert.equal(bush.kind, 'rod');
    assert.ok(Math.abs(bush.radius - (2 * 0.82 * 1.8) / 4) < 1e-9);
    assert.equal(reeds.kind, 'box');
    assert.ok(Math.abs(reeds.half[2] / reeds.half[0] - 0.3) < 1e-9);
    assert.ok(oak.radius < 1.2, 'not its crown');
    const [feet] = feetOf(2);
    assert.ok(Math.abs(feet.half[0] - 0.35) < 1e-9 && Math.abs(feet.at[2] - feet.half[2] + 0.45) < 1e-9 && Math.abs(feet.at[2] + feet.half[2] - 0.12) < 1e-9);
    assert.ok(gap(feet, posed(bodyOf('encounter/grass', 0.3, 0.3), [0.2, 0, 0.22])[0]) > 0, 'a tuft before its toes stays');
});

test('the dragon goes round what stands between, not through it, and looks where it goes', () => {
    const HEADINGS = { right: 0, front: Math.PI / 2, back: -Math.PI / 2, left: Math.PI, backRight: -Math.PI / 4, backLeft: (-3 * Math.PI) / 4 };
    const BRUSH = 0.16; // going by it may brush a thing by a tenth, and half a step of the way more between two looks
    const TURNS = 0.9; // so near to where it sets out and arrives it turns on the spot: half its length
    let round = 0, snoutFirst = 0, none = 0;
    for (const id of Object.keys(PLACES)) {
        const { around, hiding } = stand(id, WINDOWS.phone, true), front = [0, 0, 0];
        const free = (at, facing) => gapBetween(posed(GROWN, [at[0], 0, at[2]], HEADINGS[facing]), around) >= -BRUSH;
        for (const [from, goal] of [...hiding.flatMap((spot) => [[front, spot], [spot, front], [STAGE.far, spot]]), [STAGE.far, front], [hiding[0], hiding[1]]]) {
            const way = wayRound(from, goal, around, GROWN), name = `${id}: from ${from.map((value) => value.toFixed(1))} to ${goal.map((value) => value.toFixed(1))} by ${way.slice(1, -1).map((spot) => spot.map((value) => value.toFixed(1)))}`;
            assert.deepEqual([way[0], way.at(-1)], [from, goal]);
            // from one hide to the other it may find no way, long as it is, and goes straight then
            const straight = (at) => free(at, facingOn(from, goal)) || Math.hypot(at[0] - from[0], at[2] - from[2]) <= TURNS || Math.hypot(at[0] - goal[0], at[2] - goal[2]) <= TURNS;
            if (way.length === 2 && from !== front && goal !== front && from !== STAGE.far && !Array.from({ length: 59 }, (_, n) => hopAlong(way, (n + 1) / 60)).every(straight)) { none++; continue; }
            // every spot of the way, as it looks on that piece of it; but for where it sets out and arrives, there it turns
            for (let n = 1; n < 60; n++) {
                const at = hopAlong(way, n / 60), piece = pieceOf(way, n / 60);
                if (Math.hypot(at[0] - from[0], at[2] - from[2]) > TURNS && Math.hypot(at[0] - goal[0], at[2] - goal[2]) > TURNS) assert.ok(free(at, facingOn(way[piece], way[piece + 1])), `${name}: in something at ${at.map((value) => value.toFixed(2))}`);
            }
            if (way.length === 2) continue;
            round++;
            if (['back', 'front'].includes(facingOn(way[0], way[1])) || ['back', 'front'].includes(facingOn(way[1], way[2]))) snoutFirst++;
            assert.ok(secondsAlong(way) >= secondsAlong([from, goal]) && secondsAlong([[0, 0, 0], [4, 0, 0], [4, 0, 4]]) > secondsAlong([[0, 0, 0], [4, 0, 4]]), 'a way round takes longer');
        }
    }
    assert.ok(round > 8, `some hides stand in the straight way: ${round}`);
    assert.ok(none <= 3, `from hide to hide without a way: ${none}`);
    assert.ok(snoutFirst > 4, `between the hides it goes with its snout or its tail ahead: ${snoutFirst}`);
    assert.deepEqual(wayRound([0, 0, 0], [3, 0, 0], [], GROWN), [[0, 0, 0], [3, 0, 0]], 'straight where nothing stands');
    assert.ok(Math.hypot(...hopAlong([[0, 0, 0], [1, 0, 0], [1, 0, 2]], 1).map((value, i) => value - [1, 0, 2][i])) < 1e-9, 'it arrives');
    assert.ok(Math.abs(hopAlong([[0, 0, 0], [1, 0, 0], [1, 0, 2]], 1 / 3)[0] - 1) < 1e-9, 'a third of the way is the corner');
    assert.deepEqual([0.1, 0.3, 0.34, 0.9, 1].map((t) => pieceOf([[0, 0, 0], [1, 0, 0], [1, 0, 2]], t)), [0, 0, 1, 1, 1]);
    for (const t of [0, 0.2, 0.5, 0.77, 1]) assert.ok(Math.hypot(...hopAt([0, 0, 0], [3, 0, -4], t).map((value, i) => value - [3 * t, Math.abs(Math.sin(t * 5 * Math.PI)) * 0.3, -4 * t][i])) < 1e-9, 'a straight way is hopped as ever: five hops over five units');
    // long and narrow: between two walls 1 apart it fits with its snout ahead, not sideways
    const walls = [box([0, 0, -0.9], [6, 2, 0.8]), box([0, 0, 0.9], [6, 2, 0.8])];
    assert.ok(gapBetween(posed(GROWN, [0, 0, 0], 0), walls) > 0 && gapBetween(posed(GROWN, [0, 0, 0], Math.PI / 2), walls) < 0);
});
test('on paving nothing large grows: a tuft in a joint stays, and the hide the hiding needs', async () => {
    const { growsThere } = await import('../src/encounter/room.js');
    const town = PLACES.town, left = (ground) => ['hides', 'cards', 'flat'].flatMap((list) => town[list].filter((card) => growsThere(card, list, ground)).map((card) => card.art));
    assert.equal(town.ground, 'paved');
    for (const [id, place] of Object.entries(PLACES)) { const feet = place.cards.filter((card) => roleOf(card, 'cards') === 'feet'); assert.ok(!feet.length || feet.some((card) => growsThere(card, 'cards', 'paved')), `${id}: one thing by the feet stays, also on paving`); }
    assert.deepEqual(left('paved'), ['encounter/well', 'encounter/berry-tub', 'encounter/grass', 'sprites/fence']);
    assert.deepEqual(left('path'), left('paved'));
    assert.equal(left('grass').length, 6, 'on grass all of it stands');
    assert.equal(left(undefined).length, 6);
    assert.ok(growsThere({ art: 'encounter/rock', height: 1.7 }, 'cards', 'paved'), 'a rock is no plant');
});
