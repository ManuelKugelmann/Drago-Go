// "Brückenbauer" (bridge builder), pure rules: which bridges a round has, what the sum of the planks says,
// and when a round ends. Chance comes from the injected `random`. How a bridge holds is physics (truss.js).
import { LEVELS, TRIPS } from '../../data/builder.js';
import { shuffled } from '../../tasks/chance.js';
import { gradeNumber, numberText } from './planks.js';
import { isClosed, laidPlanks, openings } from './site.js';

export const FALLS = 5; // splashes in one round, then the dragon takes a break; "Nochmal" goes on at the same bridge
export const HINT_AFTER = 2; // splashes at one bridge, then a dashed line shows a strut that would help

const levelOf = (id) => LEVELS.find((level) => level.id === id);

/** The rounds a grade gets, one after the other. */
export const tripsFor = (grade) => TRIPS.filter((trip) => trip.from <= Math.max(1, gradeNumber(grade)));

/** The levels of the next round. built: rounds the child has won so far. Who has seen them all gets a new mix. */
export function roundFor({ grade, built, random }) {
    const trips = tripsFor(grade);
    if (built < trips.length) return trips[built].levels.map(levelOf);
    return shuffled(random, trips.slice(1).flatMap((trip) => trip.levels)).slice(0, 2).map(levelOf);
}

const unitOf = (site) => site.planks[0].value / site.planks[0].cells;

/** What the gap measures, as the child reads it. */
export const gapText = (site) => numberText(site.level.gap * unitOf(site));

/** The planks on the bridge as a sum, a "?" where the deck is open: "4 + ? = 12", "4 + 3 + 5 = 12". */
export function equation(site) {
    const parts = [...laidPlanks(site).map((plank) => ({ at: plank.at, text: numberText(plank.value) })), ...openings(site).map(({ from }) => ({ at: from, text: '?' }))];
    return `${parts.sort((a, b) => a.at - b.at).map((part) => part.text).join(' + ')} = ${gapText(site)}`;
}

export const LONG = 20; // letters: a sum longer than this is written smaller

/** The longest sums this bridge can come to show, one for each size of writing: its board is as wide as the widest of them from the start. */
export function longestSums(site) {
    const total = gapText(site), longest = ['', ''];
    for (let mask = 0; mask < 1 << site.planks.length; mask++) {
        const laid = site.planks.filter((_, index) => (mask >> index) & 1), open = site.level.gap - laid.reduce((cells, plank) => cells + plank.cells, 0);
        if (open < 0) continue;
        const sum = `${[...laid.map((plank) => numberText(plank.value)), ...(open ? ['?'] : [])].join(' + ')} = ${total}`, size = sum.length > LONG ? 1 : 0;
        if (sum.length > longest[size].length) longest[size] = sum;
    }
    return longest.filter(Boolean);
}

/** What is said when a plank fits nowhere: { sum: "4 + 5 = 9", by: "1" } when the planks are too long together, null when only the place is taken or the deck is full. */
export function misfit(site, id) {
    const all = [...laidPlanks(site), site.planks[id]], cells = all.reduce((sum, plank) => sum + plank.cells, 0);
    if (cells <= site.level.gap || isClosed(site)) return null;
    const sum = all.map((plank) => numberText(plank.value)).join(' + ');
    return { sum: all.length > 1 ? `${sum} = ${numberText(cells * unitOf(site))}` : sum, by: numberText((cells - site.level.gap) * unitOf(site)) };
}
