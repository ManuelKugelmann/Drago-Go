// How smoothly the game runs on this device, as small numbers per screen. Pure; speed.js keeps them.
// A row: { ms, pictures, late, longest, gaps }. gaps[n]: how many pictures came n ms after the one before.
import { AWAY_MS } from './map/quality.js';

/** The screens that measure themselves, as an adult reads them. No other name is ever kept. */
export const SCREENS = {
    map: 'Karte', meet: 'Treffen', visit: 'Besuch',
    ride: 'Reihen-Rutsch', race: 'Drachenflug', ember: 'Funkenfluss', builder: 'Brückenbauer', slice: 'Obstsalat', adventure: 'Abenteuer',
};
/** The places in depth find their step of detail (fidelity.js) together, every other screen its own. */
export const partOf = (screen) => (['meet', 'visit', 'adventure'].includes(screen) ? 'scene' : screen);
export const WARM_MS = 1500; // at the start of a screen: it is still being loaded and painted
export const LATE = 34;      // ms: a picture that comes later than this is seen as a jerk
const MOST = 120;            // ms: longer gaps are counted together
const ENOUGH = 60;           // pictures a row needs before it says anything

export const newRow = () => ({ ms: 0, pictures: 0, late: 0, longest: 0, gaps: [] });

/** Counts one gap between two pictures (ms) into the row. */
export function count(row, gap) {
    if (!(gap > 0) || gap >= AWAY_MS) return; // as long as that it is no picture, the game was out of sight
    row.ms += gap;
    row.pictures += 1;
    if (gap > LATE) row.late += 1;
    row.longest = Math.max(row.longest, Math.round(gap));
    const at = Math.min(MOST, Math.round(gap));
    row.gaps[at] = (row.gaps[at] ?? 0) + 1;
}

/** ms of the gap in the middle; 0 for an empty row */
export function middle(row) {
    let left = row.pictures / 2;
    for (let ms = 0; ms < row.gaps.length; ms++) {
        left -= row.gaps[ms] ?? 0;
        if (left <= 0 && row.gaps[ms]) return ms;
    }
    return 0;
}

const whole = (value) => Number.isFinite(value) && value >= 0;
const sound = (row) => row && whole(row.ms) && whole(row.pictures) && whole(row.late) && whole(row.longest) && Array.isArray(row.gaps);

/** What was stored -> the rows, only if they are of this build: another version runs differently. */
export function kept(stored, build) {
    if (stored?.build !== build) return {};
    return Object.fromEntries(Object.keys(SCREENS).filter((name) => sound(stored.rows?.[name])).map((name) => [name, stored.rows[name]]));
}

/** The rows as lines of text, e.g. "Karte: 60 Bilder in der Sekunde, 1,2 % ruckeln, längste Pause 48 ms (90 s), Sparstufe 1". stepOf(part) -> its step of detail now */
export function speedLines(rows, stepOf = () => 0) {
    return Object.entries(SCREENS).filter(([name]) => rows[name]?.pictures >= ENOUGH).map(([name, words]) => {
        const row = rows[name], late = ((100 * row.late) / row.pictures).toFixed(1).replace('.', ',');
        return `${words}: ${Math.round(1000 / Math.max(1, middle(row)))} Bilder in der Sekunde, ${late} % ruckeln, längste Pause ${row.longest} ms (${Math.round(row.ms / 1000)} s), Sparstufe ${stepOf(partOf(name))}`;
    });
}
