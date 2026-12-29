// The map with the ember lights, pure: which pieces the child has, whether the finale is open, and the keepsake at its end.
// Pieces are not stored. A place any of the child's dragons has finished has given its piece (see savedFinished).
import { savedFinished, savedStates } from './rules.js';

/** The places that hold a piece of the map, in their order: all but the outings, so a new outing never closes the way to the finale. */
export const mapPlaces = (levels) => levels.filter((level) => !level.extra).map((level) => level.id);

/** `book`: what is stored under `adventure` ({ [friendId]: save }). -> { [levelId]: true } for every piece found. */
export function mapPieces(book, levelIds) {
    const pieces = {};
    for (const saved of Object.values(book ?? {})) Object.assign(pieces, savedFinished(saved, levelIds));
    return pieces;
}

/**
 * What the chooser shows for the map and the finale behind it:
 * -> { id, name, theme, pieces, total, open (all pieces found), finished (by any dragon), begun (by this friend) }
 */
export function finaleChoice(book, friendId, levelIds, finale) {
    const pieces = Object.keys(mapPieces(book, levelIds)).length;
    const finished = Object.values(book ?? {}).some((saved) => savedFinished(saved, [], [finale.id])[finale.id]);
    return { id: finale.id, name: finale.name, theme: finale.theme, pieces, total: levelIds.length, open: pieces >= levelIds.length, finished, begun: Boolean(savedStates(book?.[friendId])[finale.id]) };
}

/** The keepsakes with `id` added. -> { keepsakes, fresh: was it new? } A keepsake is given once, whoever finishes. */
export function withKeepsake(keepsakes, id) {
    const have = keepsakes && typeof keepsakes === 'object' ? keepsakes : {};
    return have[id] === true ? { keepsakes: have, fresh: false } : { keepsakes: { ...have, [id]: true }, fresh: true };
}
