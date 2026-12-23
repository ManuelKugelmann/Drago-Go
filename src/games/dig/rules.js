// "Steinschatz", pure rules: a cut through the ground with layers and a depth scale. A flag stands at a depth, the dragon
// says how far from the flag a find lies, the child sets the depth and digs. Depths are metres below the ground (above it:
// below zero); a band with heights shows them the other way round, with their sign. Only the sums decide a round.
import { pick, shuffled } from '../../tasks/chance.js';
import { DIG_BANDS, DIG_FINDS, DIG_PLACES, DIG_TEXT } from '../../data/dig.js';

export const CLUES = 6; // finds a round
export const NEEDED = 5; // of them dug up at the right depth
export const CHOICES = 3; // names offered when the dragon asks for a find
const TRIES = 400;
const THIN = 0.13; // a layer is at least this share of the cut, so its name and a find fit in

/** The band of a grade. A band whose topic the class has not had yet waits, but only in the band's own grade. */
export function bandFor(grade, closed = []) {
    return DIG_BANDS.filter((band) => band.fromGrade <= grade && !(band.fromGrade === grade && closed.includes(band.needs))).at(-1) ?? DIG_BANDS[0];
}

const span = (random, from, to, grid) => from + grid * Math.floor(random() * (Math.floor((to - from) / grid) + 1)); // from..to on the grid
const digits = (value) => String(Math.abs(value)).split('').reverse().map(Number);
/** Adding a and b carries, or taking b from a borrows, in some place. */
export const carries = (a, b) => digits(a).some((digit, place) => digit + (digits(b)[place] ?? 0) > 9);
export const borrows = (a, b) => digits(b).some((digit, place) => (digits(a)[place] ?? 0) < digit);

/** The place's layers with made-up depths in true order: [{ ...layer, from, to }], from the ground to the cut's bottom. */
export function layersOf(random, band, place) {
    const thin = Math.ceil((band.bottom * THIN) / band.edge) * band.edge, free = band.bottom - thin * place.layers.length;
    const wishes = place.layers.map((layer) => layer.share * (0.7 + 0.6 * random())), all = wishes.reduce((sum, wish) => sum + wish, 0);
    let from = 0;
    return place.layers.map((layer, index) => {
        const to = index === place.layers.length - 1 ? band.bottom : from + thin + Math.round((free * wishes[index]) / all / band.edge) * band.edge;
        const made = { ...layer, from, to: Math.min(to, band.bottom - thin * (place.layers.length - 1 - index)) };
        from = made.to;
        return made;
    });
}

// Each kind of clue: the flags it needs and the depth it leads to. A flag: { at, read } – read: its number is not written.
const KINDS = {
    below: (random, band, at) => { const far = span(random, ...band.far, band.step); return { flags: [{ at: at - far }], steps: [far] }; },
    above: (random, band, at) => { const far = span(random, ...band.far, band.step); return { flags: [{ at: at + far }], steps: [-far] }; },
    readBelow: (random, band, at) => { const far = span(random, ...band.far, band.step); return { flags: [{ at: at - far, read: true }], steps: [far] }; },
    readAbove: (random, band, at) => { const far = span(random, ...band.far, band.step); return { flags: [{ at: at + far, read: true }], steps: [-far] }; },
    downUp: (random, band, at) => { const up = span(random, ...band.far, band.step), down = up + span(random, ...band.far, band.step); return { flags: [{ at: at - down + up }], steps: [down, -up] }; },
    upDown: (random, band, at) => { const down = span(random, ...band.far, band.step), up = down + span(random, ...band.far, band.step); return { flags: [{ at: at + up - down }], steps: [-up, down] }; },
    middle: (random, band, at) => { const far = span(random, ...band.far, band.step); return { flags: [{ at: at - far }, { at: at + far }], steps: [] }; },
};
const sumKind = (kind) => kind === 'below' || kind === 'above';
const twoSteps = (kind) => kind === 'downUp' || kind === 'upDown' || kind === 'middle';
const reads = (kind) => kind.startsWith('read');

const hardable = (band, kind) => sumKind(kind) && (!band.heights || kind === 'below');
/** Whether a clue's sum is a hard one: with a carry or a borrow, and with heights one that goes from above the ground to below it. */
export function hard(band, clue) {
    if (!sumKind(clue.kind)) return false;
    const [flag, far] = [clue.flags[0].at, clue.steps[0]];
    if (band.heights) return flag < 0;
    return far > 0 ? carries(flag, far) : borrows(flag, -far);
}

/** The number the child sees for a depth: the depth itself, or in a band of heights the height with its sign. */
export const seen = (band, depth) => (band.heights ? -depth || 0 : depth);
/** Written for the child: "425 m", and for heights "+35 m", "−85 m", "0 m". */
export function shown(band, depth) {
    const value = seen(band, depth), sign = !band.heights || value === 0 ? '' : value > 0 ? '+' : '\u2212';
    return `${sign}${String(Math.abs(value)).replace(/\B(?=(\d{3})+$)/g, '\u00a0')}\u00a0m`;
}

function clueFor(random, band, layers, find, kind, taken, wantHard) {
    const layer = layers.find((each) => each.id === find.layer);
    for (let n = 0; n < TRIES; n++) {
        const at = span(random, layer.from + band.step, layer.to - band.step, band.step);
        if (taken.some((other) => Math.abs(other - at) < band.apart * band.step)) continue;
        const clue = { find: find.id, kind, at, ...KINDS[kind](random, band, at) };
        if (clue.flags.some((flag) => flag.at < band.top || flag.at > band.bottom || flag.at === 0 || (flag.read && flag.at % band.edge !== 0))) continue;
        if (clue.flags.some((flag) => flag.read && flag.at % band.label === 0)) continue; // a number that is written beside it would be no reading
        if (wantHard !== undefined && hard(band, clue) !== wantHard) continue;
        return clue;
    }
    return null;
}

/** A round: { band, place, layers, clues: [{ find, kind, at, flags, steps }] }. Each clue has another find of the place. */
export function newRound({ grade, random, closed = [] }) {
    const band = bandFor(grade, closed);
    const place = pick(random, DIG_PLACES); // by chance, never by where the child is
    for (let n = 0; n < TRIES; n++) {
        const layers = layersOf(random, band, place);
        const finds = shuffled(random, DIG_FINDS.filter((find) => find.place === place.id)).slice(0, CLUES);
        const kinds = shuffled(random, band.kinds), taken = [], clues = [];
        let sumsLeft = kinds.filter((kind) => hardable(band, kind)).length, hardLeft = Math.min(band.hard ?? 0, sumsLeft);
        for (const [index, find] of finds.entries()) {
            const kind = kinds[index], counts = band.hard !== undefined && hardable(band, kind);
            const wantHard = counts ? hardLeft >= sumsLeft || (hardLeft > 0 && random() < 0.5) : undefined;
            const clue = clueFor(random, band, layers, find, kind, taken, wantHard);
            if (!clue) break;
            if (counts) { sumsLeft -= 1; if (wantHard) hardLeft -= 1; }
            taken.push(clue.at);
            clues.push(clue);
        }
        if (clues.length === CLUES) return { band, place, layers, clues };
    }
    throw new Error(`no round for grade ${grade}`);
}

export const isRight = (clue, depth) => depth === clue.at;
export const isWon = (right) => right >= NEEDED;
/** The depth a marker may stand at that is nearest to `depth`. */
export const snapped = (band, depth) => Math.min(band.bottom, Math.max(band.top, Math.round(depth / band.step) * band.step));

const plain = (a, b) => digits(a).map((digit, place) => (digit + (digits(b)[place] ?? 0)) % 10).reverse().join(''); // a + b without carrying
const lame = (a, b) => digits(a).map((digit, place) => Math.abs(digit - (digits(b)[place] ?? 0))).reverse().join(''); // a − b, the smaller digit from the larger
/**
 * The depths that the usual mistakes lead to, for the rules' own tests and the simulated children:
 * opposite (up instead of down), flag (the flag's own depth), carry (the carry or the borrow forgotten),
 * half (only the first of two steps), tick (the flag read one mark off), sign (a height without its minus).
 */
export function mistakes(band, clue) {
    const flag = clue.flags[0].at, [first = 0, second = 0] = clue.steps, out = { flag };
    if (clue.kind !== 'middle') out.opposite = flag - first - second;
    if (twoSteps(clue.kind)) out.half = clue.kind === 'middle' ? (clue.flags[1].at - clue.flags[0].at) / 2 : flag + first;
    if (reads(clue.kind)) out.tick = clue.at + band.edge;
    if (!band.heights && hard(band, clue)) out.carry = Number(first > 0 ? plain(flag, first) : lame(flag, -first));
    if (band.heights) out.sign = -clue.at;
    return Object.fromEntries(Object.entries(out).map(([kind, depth]) => [kind, snapped(band, depth)]).filter(([, depth]) => depth !== clue.at));
}

/** The dragon asks for a find the child has seen: { find, choices: [ids] }, or null while it knows fewer than two. */
export function quiz(random, known) {
    const mine = DIG_FINDS.filter((find) => known.includes(find.id));
    if (mine.length < 2) return null;
    const find = pick(random, mine);
    const others = shuffled(random, mine.filter((each) => each !== find)).concat(shuffled(random, DIG_FINDS.filter((each) => !mine.includes(each))));
    return { find: find.id, choices: shuffled(random, [find, ...others.slice(0, CHOICES - 1)].map((each) => each.id)) };
}

/** The dragon's line for a clue. */
export function said(band, clue) {
    const far = clue.steps.map((step) => shown({ ...band, heights: false }, Math.abs(step)));
    if (clue.kind === 'middle') return DIG_TEXT.middle;
    if (twoSteps(clue.kind)) return DIG_TEXT[clue.kind](...far);
    return DIG_TEXT[reads(clue.kind) ? 'read' : 'told'](far[0], clue.steps[0] > 0);
}

/** The finds a child has made, from what is kept on the device (`finds`); anything else than { id: true } counts as none. */
export function knownOf(kept) {
    return kept && typeof kept === 'object' && !Array.isArray(kept) ? DIG_FINDS.filter((find) => kept[find.id] === true).map((find) => find.id) : [];
}
/** What is kept after a find: only ever more. */
export const keptWith = (kept, id) => ({ ...(kept && typeof kept === 'object' && !Array.isArray(kept) ? kept : {}), [id]: true });
/** Which page of the shelf shows a place's board. pages: as leaves() (src/page-turn.js) makes them out of the places; the first, if none does. */
export const leafOf = (pages, place) => Math.max(0, pages.findIndex(({ items }) => items.some(({ id }) => id === place)));
