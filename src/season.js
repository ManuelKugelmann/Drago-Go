// The season out there just now, by the calendar; for developing, &season=winter (spring, summer, autumn) in the address is another one.
import { HILLS, seasonOf, seasonsAt } from './data/hills.js';

const wanted = new URLSearchParams(location.search).get('season');

export const seasonNow = () => (wanted in HILLS ? wanted : seasonOf(new Date().getMonth()));

/** The same with the turn from one season to the next: { from, to, share }, of seasonsAt() */
export function seasonsNow(now = new Date()) {
    return wanted in HILLS ? { from: wanted, to: wanted, share: 0 } : seasonsAt(now.getFullYear(), now.getMonth(), now.getDate());
}
