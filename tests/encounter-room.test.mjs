// The meeting places as they are in the data: with their bodies (src/encounter/room.js) nothing stands in anything else.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLACES, STAGE } from '../src/data/meetings.js';
import { EXTENTS } from '../src/data/extents.js';
import { bodyOf, feetOf, roleOf, roomFor, wishedOf } from '../src/encounter/room.js';
import { gap, gapBetween } from '../src/space/gap.js';
import { box, posed } from '../src/space/solids.js';

// width by height of the pictures in public/art/ (a test loads no pictures)
const SHAPE = { 'adventure/snow-bush': 1, 'adventure/snow-fir': 1, 'adventure/snow-rock': 1, 'encounter/berry-bush': 350 / 261, 'encounter/bush': 344 / 241, 'encounter/cactus': 231 / 460, 'encounter/cloud-high': 330 / 300, 'encounter/cloud-wide': 384 / 226, 'encounter/flowers': 348 / 259, 'encounter/grass': 363 / 340, 'encounter/haystack': 401 / 320, 'encounter/reeds': 306 / 399, 'encounter/rock': 329 / 285, 'encounter/rock-fire': 329 / 285, 'encounter/rock-sand': 329 / 285, 'encounter/sand': 384 / 225, 'encounter/spikes-fire': 384 / 286, 'encounter/spikes-fire-slim': 245 / 286, 'encounter/well': 320 / 330, 'garden/plant-1': 283 / 420, 'garden/plant-2': 257 / 420, 'garden/plant-3': 327 / 420, 'garden/plant-4': 388 / 420, 'sprites/fence': 1, 'sprites/tree-apple': 1, 'sprites/tree-blossom': 1, 'sprites/tree-fir': 1, 'sprites/tree-linden': 1, 'sprites/tree-oak': 1, 'sprites/tree-poplar': 1, 'sprites/tree-spruce': 1 };
const TALL = 2, WINDOWS = { phone: { left: -1.8, right: 1.8 }, wide: { left: -5.5, right: 5.5 } }, PAINTED = 7;

function stand(id, window, deep) {
    const place = PLACES[id], lists = { hides: place.hides, cards: place.cards, flat: deep ? [] : place.flat };
    const things = Object.entries(lists).flatMap(([list, cards]) => cards.map((card) => {
        const wide = card.height * SHAPE[card.art];
        return { art: card.art, role: roleOf(card, list), x: wishedOf(card, wide, window, PAINTED, STAGE.eye[2]), z: card.z, wide, tall: card.height };
    }));
    const stones = (place.stones ?? []).map((stone) => box([stone.x, 0, stone.z], [stone.wide, 0.3, 0.9]));
    const feet = [[0, 0, 0], STAGE.far].flatMap((at) => posed(feetOf(TALL), [at[0], stones.length ? 0.3 : 0, at[2]]));
    const room = roomFor(things, [...stones, ...feet], TALL);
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

test('a hide moves little, and behind each the dragon finds room for its feet', () => {
    for (const id of Object.keys(PLACES)) {
        const { things, spots, solids, hiding } = stand(id, WINDOWS.phone, true), hides = things.map((thing, n) => [thing, spots[n]]).filter(([thing]) => thing.role === 'hide');
        assert.equal(hiding.length, hides.length);
        hides.forEach(([thing, spot], n) => {
            assert.ok(Math.hypot(spot.x - thing.x, spot.z - thing.z) <= 0.3 + 1e-9, `${id}: a hide moved farther than 0.3`);
            assert.ok(gapBetween(posed(feetOf(TALL), hiding[n]), solids) >= -1e-9, `${id}: the dragon's feet stand in something behind ${thing.art}`);
            assert.ok(hiding[n][2] < spot.z && Math.abs(hiding[n][0] - spot.x) < 1.2, `${id}: it hides behind ${thing.art}, not somewhere else`);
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

test('the dragon goes round what stands between, not through it', async () => {
    const { wayRound } = await import('../src/encounter/room.js');
    const { hopAlong, hopAt, secondsAlong } = await import('../src/encounter/way.js');
    let round = 0;
    for (const id of Object.keys(PLACES)) {
        const { bodies, hiding } = stand(id, WINDOWS.phone, true), free = (at) => gapBetween(posed(feetOf(TALL), [at[0], 0, at[2]]), bodies) >= -1e-9;
        for (const to of hiding) for (const [from, goal] of [[[0, 0, 0], to], [to, [0, 0, 0]]]) {
            const way = wayRound(from, goal, bodies, TALL);
            assert.deepEqual([way[0], way.at(-1)], [from, goal]);
            if (way.length === 2) continue;
            round++;
            // every spot of the way, but for where it sets out and arrives
            for (let n = 1; n < 40; n++) { const at = hopAlong(way, n / 40); if (Math.hypot(at[0] - from[0], at[2] - from[2]) > 0.25 && Math.hypot(at[0] - goal[0], at[2] - goal[2]) > 0.25) assert.ok(free(at), `${id}: in something at ${at.map((value) => value.toFixed(2))}`); }
            assert.ok(secondsAlong(way) > secondsAlong([from, goal]), 'a way round takes longer');
        }
    }
    assert.ok(round > 4, `some hides stand in the straight way: ${round}`);
    assert.deepEqual(wayRound([0, 0, 0], [3, 0, 0], [], TALL), [[0, 0, 0], [3, 0, 0]], 'straight where nothing stands');
    assert.ok(Math.hypot(...hopAlong([[0, 0, 0], [1, 0, 0], [1, 0, 2]], 1).map((value, i) => value - [1, 0, 2][i])) < 1e-9, 'it arrives');
    assert.ok(Math.abs(hopAlong([[0, 0, 0], [1, 0, 0], [1, 0, 2]], 1 / 3)[0] - 1) < 1e-9, 'a third of the way is the corner');

    for (const t of [0, 0.2, 0.5, 0.77, 1]) assert.ok(Math.hypot(...hopAt([0, 0, 0], [3, 0, -4], t).map((value, i) => value - [3 * t, Math.abs(Math.sin(t * 5 * Math.PI)) * 0.3, -4 * t][i])) < 1e-9, 'a straight way is hopped as ever: five hops over five units');
    // the way it comes to the child is nearly straight: no corner at the far end
    for (const id of Object.keys(PLACES)) {
        const { bodies } = stand(id, WINDOWS.phone, true), way = wayRound(STAGE.far, [0, 0, 0], bodies, TALL), straight = Math.hypot(STAGE.far[0], STAGE.far[2]);
        assert.ok(way.slice(1).reduce((sum, to, i) => sum + Math.hypot(to[0] - way[i][0], to[2] - way[i][2]), 0) < straight * 1.02, `${id}: it comes by ${way[1]}`);
    }
});

test('on paving nothing large grows: a tuft in a joint stays, and the hide the hiding needs', async () => {
    const { growsThere } = await import('../src/encounter/room.js');
    const town = PLACES.town, left = (ground) => ['hides', 'cards', 'flat'].flatMap((list) => town[list].filter((card) => growsThere(card, list, ground)).map((card) => card.art));
    assert.equal(town.ground, 'paved');
    for (const [id, place] of Object.entries(PLACES)) { const feet = place.cards.filter((card) => roleOf(card, 'cards') === 'feet'); assert.ok(!feet.length || feet.some((card) => growsThere(card, 'cards', 'paved')), `${id}: one thing by the feet stays, also on paving`); }
    assert.deepEqual(left('paved'), ['encounter/well', 'encounter/berry-bush', 'encounter/grass', 'sprites/fence']);
    assert.deepEqual(left('path'), left('paved'));
    assert.equal(left('grass').length, 6, 'on grass all of it stands');
    assert.equal(left(undefined).length, 6);
    assert.ok(growsThere({ art: 'encounter/rock', height: 1.7 }, 'cards', 'paved'), 'a rock is no plant');
});
