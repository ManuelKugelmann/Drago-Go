// The season out there just now, by the calendar; for developing, &season=winter (spring, summer, autumn) in the address is another one.
import { HILLS, seasonOf, seasonsAt } from './data/hills.js';
import { SUMMER, seasonMix } from './map/three/seasons.js';

const wanted = new URLSearchParams(location.search).get('season');

export const seasonNow = () => (wanted in HILLS ? wanted : seasonOf(new Date().getMonth()));

/** The same with the turn from one season to the next: { from, to, share }, of seasonsAt() */
export function seasonsNow(now = new Date()) {
    return wanted in HILLS ? { from: wanted, to: wanted, share: 0 } : seasonsAt(now.getFullYear(), now.getMonth(), now.getDate());
}

/** How much of each season there is on the map of this land (map/lands.js), as seasonMix() says it: outside that of the calendar; the hollow world has none. */
export const seasonIn = (land) => (land.vault ? SUMMER : seasonMix(seasonsNow()));
