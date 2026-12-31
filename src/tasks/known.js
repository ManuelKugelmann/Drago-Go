// The times tables a child knows by heart: every sum it has typed right at the first try. The table in the exercise book fills in with them (lessons/times-table.js), and what is missing there is asked when it practises that chapter.
// Pure; stored on the device beside the sums that come back (facts.js) as a list of keys.
import { pick } from './chance.js';
import { asks, factOf } from './facts.js';

const FROM = 2, TO = 10, NUMBERS = Array.from({ length: TO - FROM + 1 }, (_, n) => n + FROM);
const FIRST = [2, 10, 5]; // the rows that are learnt first (LehrplanPLUS GS Mathematik 1/2, 1.2), then the squares, then what lies between them
const AT_ONCE = 6, SHARE = 0.7; // from so many of the next gaps one is picked; so often it is a gap

const rowAt = ([a, b]) => { const at = FIRST.findIndex((row) => row === a || row === b); return at < 0 ? FIRST.length + (a === b ? 0 : 1) : at; };
/** Every sum of the table once, in the order in which they are learnt. */
export const TABLE = NUMBERS.flatMap((a) => NUMBERS.filter((b) => b >= a).map((b) => [a, b])).sort((one, other) => rowAt(one) - rowAt(other)).map(([a, b]) => factOf('times', a, b));

/** The stored value made whole. */
export const knownOf = (stored) => (Array.isArray(stored) ? TABLE.filter((fact) => stored.includes(fact)) : []);
/** The list with one more in it, or the same list. */
export const withKnown = (known, fact) => (TABLE.includes(fact) && !known.includes(fact) ? [...known, fact] : known);

/** The next gap of the table to be asked in this chapter (chapters.js), as `facts.due` gives it, or null. returning(fact): it was missed and comes back by itself; rows: as in asks() */
export function gapIn(chapter, { known, returning, rows, random }) {
    const gaps = TABLE.filter((fact) => !known.includes(fact) && !returning(fact) && asks(chapter.kind, fact, rows));
    return gaps.length && random() < SHARE ? { ...chapter, fact: pick(random, gaps.slice(0, AT_ONCE)) } : null;
}
