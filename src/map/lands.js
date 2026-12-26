// The two lands a child walks through on the same map: the one outside, where it really is, and the hollow world (data/hollowWorld.js). Which one a place belongs to says how the
// map treats it; nothing else has to know. Pure.
import { HOLLOW as PLACE } from '../data/hollowWorld.js';
import { distanceMeters } from './geo.js';

/** start: where one comes in; null: where the child is. file: its map that comes with the game. whole: all there is of it stands in that file, nothing is ever fetched. vault: rock above it instead of the sky, and no weather; around which place, and how far from it the walls begin.
 *  taps: one walks there by tapping the map, wherever the child is, and no way there counts as walked. */
export const OUTSIDE = { id: 'outside', start: null, file: 'map/town.bin', whole: false, vault: null, taps: false };
export const HOLLOW = { id: 'hollow', start: PLACE.start, file: PLACE.file, whole: true, vault: { ...PLACE.middle, walls: PLACE.walls }, taps: true };
export const LANDS = { outside: OUTSIDE, hollow: HOLLOW };
export const landOf = ({ lat, lon }) => (distanceMeters({ lat, lon }, PLACE.middle) < PLACE.ends ? HOLLOW : OUTSIDE);

/** So far one can walk there: a place beyond the walls becomes the last one before them. */
export function reachable(place) {
    const far = distanceMeters(PLACE.middle, place);
    if (landOf(place) === OUTSIDE || far <= PLACE.walks) return place;
    const share = PLACE.walks / far, { lat, lon } = PLACE.middle;
    return { lat: lat + (place.lat - lat) * share, lon: lon + (place.lon - lon) * share };
}
