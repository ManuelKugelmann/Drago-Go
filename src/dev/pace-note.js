// How smoothly something ran, in numbers for the people who build the game. Pure.

const LATE = 1.5; // a picture that took so many times as long as the usual one came too late

/** gaps: ms from picture to picture, spent: ms of work for each picture, [] if nobody knows -> { rate: pictures a second, late: share of them, work: ms, the usual one, most: ms, only one in twenty took longer, longest: ms from one picture to the next }, null: nothing measured */
export function paceOf(gaps, spent) {
    if (!gaps.length) return null;
    const sorted = (values) => [...values].sort((a, b) => a - b), at = (values, share) => values[Math.min(values.length - 1, Math.floor(values.length * share))];
    const usual = at(sorted(gaps), 0.5), work = sorted(spent);
    return { rate: 1000 / (gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length), late: gaps.filter((gap) => gap > usual * LATE).length / gaps.length, work: at(work, 0.5), most: at(work, 0.95), longest: Math.max(...gaps) };
}

const number = (value, digits = 0) => value.toFixed(digits).replace('.', ',');

/** A place that was opened by itself (tempo.js). after: ms until it was there, step: of detail (fidelity.js); found: of paceOf(); later: { after, found, step }, what it came to when the game had found the step for this device; chip: of chipTime() */
export function placeLine(name, after, found, step, later = null, chip = null) {
    const line = `${name}: nach ${number(after / 1000, 1)} s da, ${found ? `${number(found.rate)} Bilder/s, ${number(found.late * 100)} % zu spät, längstes ${number(found.longest)} ms` : 'kein Bild'}, Stufe ${step}`;
    return `${line}${later ? `; ${number(later.after / 1000)} s später Stufe ${later.step}: ${later.found ? `${number(later.found.rate)} Bilder/s` : 'kein Bild'}` : ''}${chip === null ? '' : `; 3D: Chip ${number(chip.each, 1)} ms je Bild, ${number(chip.share * 100)} % der Zeit`}`;
}

/** The first 3D dragon of a visit: how long everything stood still when it came, for its programs are used for the first time then. longest: ms */
export const firstLine = (longest) => (longest ? `Als er kam, stand das Bild höchstens ${number(longest)} ms` : 'Er kam nicht');

/** One line of it, short enough for a phone: pictures a second, how many of them came late, work for one. */
export const paceLine = (name, { rate, late, work, most }) => `${name}: ${number(rate)} Bilder/s, ${number(late * 100)} % zu spät${work === undefined ? '' : `, ${number(work, 1)} bis ${number(most, 1)} ms`}`;
