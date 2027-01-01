// The meeting places as the stage lays them out (src/encounter/stage.js), for tests: every thing with its body, the room they find.
import { PLACES, STAGE } from '../src/data/meetings.js';
import { extentsOf } from '../src/dragons/extents.js';
import { dragonBody, feetOf, inSnow, roleOf, roomFor, wishedOf } from '../src/encounter/room.js';
import { box, posed } from '../src/space/solids.js';

// width by height of the pictures in public/art/ (a test loads no pictures)
export const SHAPE = { 'garden/things/fence-wood': 636 / 153, 'garden/things/bench-wood': 333 / 225, 'farm/hive': 163 / 264, 'adventure/snow-bush': 1, 'adventure/snow-bush-empty': 1, 'adventure/snow-fir': 1, 'adventure/snow-fir-2': 1, 'encounter/berry-tub-snow': 350 / 354, 'encounter/well-snow': 320 / 338, 'encounter/haystack-snow': 361 / 283, 'encounter/rock-snow': 329 / 299, 'encounter/bush-snow': 344 / 241, 'adventure/snow-rock': 1, 'adventure/snow-rock-2': 385 / 226, 'encounter/reeds-2': 380 / 399, 'sprites/bush-wide': 401 / 218, 'sprites/bush-tall': 272 / 268, 'garden/things/reeds-green': 291 / 252, 'adventure/snow-rock-3': 244 / 334, 'encounter/rock-2': 384 / 220, 'encounter/rock-3': 244 / 322, 'encounter/rock-fire-2': 384 / 220, 'encounter/rock-fire-3': 244 / 322, 'encounter/rock-sand-2': 384 / 220, 'encounter/rock-sand-3': 244 / 322, 'encounter/barley': 380 / 360, 'encounter/barley-low': 330 / 250, 'encounter/berry-bush': 350 / 261, 'encounter/berry-tub': 350 / 354, 'encounter/bush': 344 / 241, 'encounter/cactus': 231 / 460, 'encounter/cloud-high': 330 / 249, 'encounter/cloud-wide': 384 / 172, 'encounter/flowers': 348 / 259, 'encounter/grass': 363 / 340, 'encounter/haystack': 361 / 275, 'encounter/poppies': 260 / 190, 'encounter/reeds': 306 / 399, 'encounter/rock': 329 / 285, 'encounter/rock-fire': 329 / 285, 'encounter/rock-sand': 329 / 285, 'encounter/sand': 384 / 225, 'encounter/spikes-fire': 384 / 286, 'encounter/spikes-fire-slim': 245 / 286, 'encounter/well': 320 / 330, 'garden/plant-1': 283 / 420, 'garden/plant-2': 257 / 420, 'garden/plant-3': 327 / 420, 'garden/plant-4': 388 / 420, 'sprites/fence': 1, 'sprites/tree-apple': 1, 'sprites/tree-blossom': 1, 'sprites/tree-fir': 1, 'sprites/tree-linden': 1, 'sprites/tree-oak': 1, 'sprites/tree-oak-bare': 1, 'sprites/tree-poplar': 1, 'sprites/tree-spruce': 1 };
export const TALL = 2, GROWN = dragonBody(extentsOf(1), TALL), WINDOWS = { phone: { left: -1.8, right: 1.8 }, wide: { left: -5.5, right: 5.5 } }, PAINTED = 7;

/** kept: solids of room that is kept free for what comes later (the things it wishes for); snow: it lies. */
export function stand(id, window, deep, dragon = GROWN, kept = [], snow = false) {
    const place = PLACES[id], lists = { hides: place.hides, cards: place.cards, flat: deep ? [] : place.flat };
    const things = Object.entries(lists).flatMap(([list, cards]) => cards.map((card) => [card, snow ? inSnow(card) : card]).filter(([, seen]) => seen).map(([written, card]) => {
        const wide = card.height * SHAPE[card.art];
        return { art: card.art, role: roleOf(written, list), x: wishedOf(card, wide, window, PAINTED, STAGE.eye[2]), z: card.z, wide, tall: card.height };
    }));
    const stones = (place.stones ?? []).map((stone) => box([stone.x, 0, stone.z], [stone.wide, 0.3, 0.9]));
    const feet = [[0, 0, 0], STAGE.far].flatMap((at) => posed(feetOf(TALL), [at[0], stones.length ? 0.3 : 0, at[2]]));
    const fixed = [...stones, ...feet, ...kept], room = roomFor(things, fixed, dragon);
    return { things, fixed, ...room, solids: [...fixed, ...room.bodies] };
}
