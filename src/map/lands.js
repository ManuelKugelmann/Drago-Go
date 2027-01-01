// The two lands a child walks through on the same map: the one outside, where it really is, and the hollow world (data/hollowWorld.js). Which one a place belongs to says how the
// map treats it; nothing else has to know. Pure.
import { HOLLOW as PLACE } from '../data/hollowWorld.js';
import { distanceMeters } from './geo.js';
import { reached, valleyAt } from './valleys.js';

/** start: where one comes in; null: where the child is. file: its map that comes with the game. houses: a second file with the houses the land survey has measured in the middle of it (tiles/house-rows.js). whole: all there is of it stands in that file, nothing is ever fetched. vault: rock above it instead of the sky, and no weather; around which place, and so far to each side of it one knows its ground from afar.
 *  taps: one walks there by tapping the map, wherever the child is, and no way there counts as walked. */
export const OUTSIDE = { id: 'outside', start: null, file: 'map/town.bin', houses: 'map/houses.bin', whole: false, vault: null, taps: false };
export const HOLLOW = { id: 'hollow', start: PLACE.start, file: PLACE.file, houses: null, whole: true, vault: { ...PLACE.middle, reach: PLACE.afar.reach }, taps: true };
export const LANDS = { outside: OUTSIDE, hollow: HOLLOW };
export const landOf = ({ lat, lon }) => (distanceMeters({ lat, lon }, PLACE.middle) < PLACE.ends ? HOLLOW : OUTSIDE);

/** So far one can walk there from where one stands: outside to any place, in the hollow world up to the walls (valleys.js). */
export const reachable = (from, place) => (landOf(place) === OUTSIDE ? place : reached(from, place));
/** Whose land it is there: { id, lives, name } of a valley, or null. */
export const homeOf = (place) => (landOf(place) === OUTSIDE ? null : valleyAt(place));
