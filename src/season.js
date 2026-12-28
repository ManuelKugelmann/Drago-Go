// The season out there just now, by the calendar; for developing, &season=winter (spring, summer, autumn) in the address is another one.
import { HILLS, seasonOf } from './data/hills.js';

const wanted = new URLSearchParams(location.search).get('season');

export const seasonNow = () => (wanted in HILLS ? wanted : seasonOf(new Date().getMonth()));
