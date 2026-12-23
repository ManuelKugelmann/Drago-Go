// The adventure's map as a level, pure: where each place has its spot, what a spot shows, where the dragon stands.
import { passable, readIsland, newState } from './rules.js';

const SPOT = /[1-9*]/;

/**
 * data: WORLD of src/data/world.js. -> an island as readIsland makes it, with one thing of kind 'place' for every spot:
 * { id, kind: 'place', x, y, level: the place's id (the finale's for *), size: how much larger than a thing it is shown }.
 * A digit without a place in `data.places` is grass.
 */
export function readWorld(data, finaleId) {
    const spots = [];
    const rows = data.rows.map((row, y) => [...row].map((sign, x) => {
        if (!SPOT.test(sign)) return sign;
        const level = sign === '*' ? finaleId : data.places[Number(sign) - 1];
        if (level) spots.push({ id: `place-${level}`, kind: 'place', x, y, level, size: data.spot ?? 1 });
        return '.';
    }).join(''));
    const island = readIsland({ ...data, rows });
    island.things.push(...spots);
    island.fit = data.fit;
    return island;
}

/** What a spot shows, as one word list: the picture of a spot is painted again only when this changes. */
const shows = (place) => ['open', 'finished', 'begun', 'crystal', 'next'].filter((key) => place[key]).join(' ') || 'hidden';

/**
 * places: of levelChoices (rules.js); map: of finaleChoice (story.js); at: the id of the place the dragon was at last.
 * -> { state: where the dragon stands and what every spot shows, spots: [{ thing, place }] in the order of `places`, then the finale }
 * A spot's `place` is what the chooser tells about it: { id, name, parts, theme, open, finished, begun, crystal, next, pieces?, total? }.
 */
export function worldNow(island, places, map, at) {
    const finale = map && { id: map.id, name: map.name, parts: map.parts, theme: 'summit', open: map.open, finished: map.finished, begun: map.begun, crystal: false, next: map.open && !map.finished, pieces: map.pieces, total: map.total };
    const spots = [...places, ...(finale ? [finale] : [])].map((place) => ({ place, thing: island.things.find((thing) => thing.level === place.id) })).filter((spot) => spot.thing);
    const state = newState(island);
    for (const { thing, place } of spots) state.done[thing.id] = `${shows(place)} ${place.pieces ?? ''}`;
    const last = spots.find((spot) => spot.place.id === at && spot.place.open);
    const stand = last && standBy(island, state, last.thing);
    if (stand) Object.assign(state, stand);
    return { state, spots };
}

/**
 * The tile from which a spot is entered: on the path beside it, two tiles towards the middle of the map, so the dragon does
 * not stand in its picture; else next to it: towards the middle, in front, on the other side, behind.
 */
export function standBy(island, state, thing) {
    const inward = Math.sign(island.width / 2 - (thing.x + 0.5));
    const free = (dx, dy) => passable(island, state, thing.x + dx, thing.y + dy);
    if (inward && free(inward, 0) && free(2 * inward, 0)) return { x: thing.x + 2 * inward, y: thing.y };
    for (const [dx, dy] of [[inward, 0], [0, 1], [-inward, 0], [0, -1]]) {
        if ((dx || dy) && free(dx, dy)) return { x: thing.x + dx, y: thing.y + dy };
    }
    return null;
}
