// "Steinschatz", pure rules: a cut through the ground with layers and a depth scale. A flag stands at a depth, the dragon
// says how far from the flag a find lies, the child sets the depth and digs. Depths are metres below the ground (above it:
// below zero); a band with heights shows them the other way round, with their sign. Only the sums decide a round.
import { pick, shuffled } from '../../tasks/chance.js';
import { DIG_ALIKE, DIG_BANDS, DIG_CHAPTERS, DIG_FINDS, DIG_PLACES, DIG_TEXT } from '../../data/dig.js';
import { DIG_FACTS, FACT_BANDS } from '../../data/digFacts.js';
import { createFresh } from '../fresh.js';

export const CLUES = 8; // finds a round: the six of a place, then two of them come once more and the dragon asks for their names
export const NEEDED = 6; // of them dug up at the right depth
export const CHOICES = 3; // names offered when the dragon asks for a find
const TRIES = 400;
const THIN = 0.13; // a layer is at least this share of the cut, so its name and a find fit in

/** The bands of a grade. A band whose topic the class has not had yet waits, but only in the band's own grade. */
export function bandsFor(grade, closed = []) {
    const open = DIG_BANDS.filter((band) => band.fromGrade <= grade && !(band.fromGrade === grade && closed.includes(band.needs)));
    return open.length ? open.filter((band) => band.fromGrade === open.at(-1).fromGrade) : [DIG_BANDS[0]];
}
/** What comes instead of a clue while the class has not had its topic. */
const INSTEAD = { row: ['math:times', 'pair'], shareBelow: ['math:divide', 'below'], shareAbove: ['math:divide', 'above'] };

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

// Each kind of clue: the flags it needs and the depth it leads to, or null when it cannot lead there. A flag: { at, read } – read: its number is not written.
// sum: [count, each] of a product, or [all, parts] of a division whose result is the step.
function shared(random, band, at, way) {
    const far = span(random, 2, 10, 1), parts = pick(random, band.rows);
    return { flags: [{ at: at - way * far }], steps: [way * far], sum: [far * parts, parts] };
}
const KINDS = {
    below: (random, band, at) => { const far = span(random, ...band.far, band.step); return { flags: [{ at: at - far }], steps: [far] }; },
    above: (random, band, at) => { const far = span(random, ...band.far, band.step); return { flags: [{ at: at + far }], steps: [-far] }; },
    readBelow: (random, band, at) => { const far = span(random, ...band.far, band.step); return { flags: [{ at: at - far, read: true }], steps: [far] }; },
    readAbove: (random, band, at) => { const far = span(random, ...band.far, band.step); return { flags: [{ at: at + far, read: true }], steps: [-far] }; },
    downUp: (random, band, at) => { const up = span(random, ...band.far, band.step), down = up + span(random, ...band.far, band.step); return { flags: [{ at: at - down + up }], steps: [down, -up] }; },
    upDown: (random, band, at) => { const down = span(random, ...band.far, band.step), up = down + span(random, ...band.far, band.step); return { flags: [{ at: at + up - down }], steps: [-up, down] }; },
    pair: (random, band, at) => ((band.bottom - at) % band.pairs ? null : { flags: [], steps: [at - band.bottom] }), // from the bottom up
    row: (random, band, at) => {
        const ways = band.rows.flatMap((row) => [[at / row / band.tens, row], [row, at / row / band.tens]]).filter(([count, each]) => Number.isInteger(count) && Number.isInteger(each) && count > 1 && each > 1 && count <= 10 && each <= 10);
        if (!ways.length) return null;
        const [count, each] = pick(random, ways);
        return { flags: [], steps: [at], sum: [count, each * band.tens] };
    },
    shareBelow: (random, band, at) => shared(random, band, at, 1),
    shareAbove: (random, band, at) => shared(random, band, at, -1),
    middle: (random, band, at) => { const far = span(random, ...band.far, band.step); return { flags: [{ at: at - far }, { at: at + far }], steps: [] }; },
};
const sumKind = (kind) => kind === 'below' || kind === 'above';
const twoSteps = (kind) => kind === 'downUp' || kind === 'upDown' || kind === 'middle';
const reads = (kind) => kind.startsWith('read'), shares = (kind) => kind.startsWith('share');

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
        const way = KINDS[kind](random, band, at), clue = { find: find.id, kind, at, ...way };
        if (!way) continue;
        if (clue.flags.some((flag) => flag.at < band.top || flag.at > band.bottom || flag.at === 0 || (flag.read && flag.at % band.edge !== 0))) continue;
        if (clue.flags.some((flag) => flag.read && flag.at % band.label === 0)) continue; // a number that is written beside it would be no reading
        if (wantHard !== undefined && hard(band, clue) !== wantHard) continue;
        return clue;
    }
    return null;
}

/** A round: { band, place, layers, clues: [{ find, kind, at, flags, steps, sum, again: this find was there before }] }. */
export function newRound({ grade, random, fresh = createFresh(), closed = [] }) {
    const band = pick(random, bandsFor(grade, closed));
    const place = fresh.one(random, DIG_PLACES, (one) => one.id); // by chance, never by where the child is
    for (let n = 0; n < TRIES; n++) {
        const layers = layersOf(random, band, place);
        const all = shuffled(random, DIG_FINDS.filter((find) => find.place === place.id)), twice = shuffled(random, all.filter((find) => !find.once)).slice(0, CLUES - all.length);
        const finds = [...all, ...twice.sort((a, b) => isRiddle(a, grade) - isRiddle(b, grade))]; // the very last one is guessed (dig.js)
        const kinds = shuffled(random, band.kinds.map((kind) => (closed.includes(INSTEAD[kind]?.[0]) ? INSTEAD[kind][1] : kind))), taken = [], clues = [];
        let sumsLeft = kinds.filter((kind) => hardable(band, kind)).length, hardLeft = Math.min(band.hard ?? 0, sumsLeft);
        for (const [index, find] of finds.entries()) {
            const kind = kinds[index], counts = band.hard !== undefined && hardable(band, kind);
            const wantHard = counts ? hardLeft >= sumsLeft || (hardLeft > 0 && random() < 0.5) : undefined;
            const clue = clueFor(random, band, layers, find, kind, taken, wantHard);
            if (!clue) break;
            if (counts) { sumsLeft -= 1; if (wantHard) hardLeft -= 1; }
            taken.push(clue.at);
            clues.push({ ...clue, again: index >= all.length });
        }
        if (clues.length === CLUES) return { band, place, layers, clues };
    }
    throw new Error(`no round for grade ${grade}`);
}

export const isRight = (clue, depth) => depth === clue.at;
/** Of the exercise book (data/dig.js). */
export const chapterOf = (band, clue) => (band.heights ? DIG_CHAPTERS.heights : DIG_CHAPTERS[clue.kind] ?? null);
export const isWon = (right) => right >= NEEDED;
/** The depth a marker may stand at that is nearest to `depth`. */
export const snapped = (band, depth) => Math.min(band.bottom, Math.max(band.top, Math.round(depth / band.step) * band.step));

const plain = (a, b) => digits(a).map((digit, place) => (digit + (digits(b)[place] ?? 0)) % 10).reverse().join(''); // a + b without carrying
const lame = (a, b) => digits(a).map((digit, place) => Math.abs(digit - (digits(b)[place] ?? 0))).reverse().join(''); // a − b, the smaller digit from the larger
/**
 * The depths that the usual mistakes lead to, for the rules' own tests and the simulated children:
 * opposite (up instead of down), flag (the flag's own depth), carry (the carry or the borrow forgotten),
 * half (only the first of two steps), tick (the flag read one mark off), sign (a height without its minus),
 * rest (what is left below a find taken for its depth), row (one row too far).
 */
export function mistakes(band, clue) {
    const [first = 0, second = 0] = clue.steps;
    if (!clue.flags.length) return Object.fromEntries([clue.kind === 'pair' ? ['rest', -first] : ['row', clue.at - clue.sum[1]]].map(([kind, depth]) => [kind, snapped(band, depth)]).filter(([, depth]) => depth !== clue.at));
    const flag = clue.flags[0].at, out = { flag };
    if (clue.kind !== 'middle') out.opposite = flag - first - second;
    if (twoSteps(clue.kind)) out.half = clue.kind === 'middle' ? (clue.flags[1].at - clue.flags[0].at) / 2 : flag + first;
    if (reads(clue.kind)) out.tick = clue.at + band.edge;
    if (!band.heights && hard(band, clue)) out.carry = Number(first > 0 ? plain(flag, first) : lame(flag, -first));
    if (band.heights) out.sign = -clue.at;
    return Object.fromEntries(Object.entries(out).map(([kind, depth]) => [kind, snapped(band, depth)]).filter(([, depth]) => depth !== clue.at));
}

/** The names the dragon offers for a find: its own and others, first of finds the child has seen; none that its sentence would fit as well. */
export function namesFor(random, find, known) {
    const like = DIG_ALIKE.find((group) => group.includes(find)) ?? [];
    const others = shuffled(random, DIG_FINDS.filter(({ id }) => id !== find && !like.includes(id))), seen = others.filter(({ id }) => known.includes(id));
    return shuffled(random, [find, ...[...seen, ...others.filter((each) => !seen.includes(each))].slice(0, CHOICES - 1).map(({ id }) => id)]);
}

/** Whether a find can be guessed by its sentence: no find's name stands in it. */
export function isRiddle(find, grade) {
    const fact = factFor(find, grade).toLowerCase();
    return !DIG_FINDS.some(({ name }) => fact.includes(name.toLowerCase()));
}

/** The dragon's line for a clue. */
export function said(band, clue) {
    const far = clue.steps.map((step) => shown({ ...band, heights: false }, Math.abs(step)));
    if (clue.kind === 'middle') return DIG_TEXT.middle;
    if (clue.kind === 'pair') return DIG_TEXT.pair(far[0]);
    if (clue.kind === 'row') return DIG_TEXT.row(clue.sum[0], shown(band, clue.sum[1]));
    if (shares(clue.kind)) return DIG_TEXT.told(`${clue.sum[0]}\u00a0:\u00a0${shown(band, clue.sum[1])}`, clue.steps[0] > 0);
    if (twoSteps(clue.kind)) return DIG_TEXT[clue.kind](...far);
    return DIG_TEXT[reads(clue.kind) ? 'read' : 'told'](far[0], clue.steps[0] > 0);
}

/** A number in a sum: "1 250", "−85". */
const inSum = (value) => `${value < 0 ? '\u2212' : ''}${String(Math.abs(value)).replace(/\B(?=(\d{3})+$)/g, '\u00a0')}`;

/**
 * What it says where nothing was: how far down the find lay, and how that is worked out: as a number pair, a product or a division, or from
 * the flag on, step by step ("14 + 5 = 19", with heights "35 − 95 = −60"). Between two flags the picture shows it.
 */
export function told(band, clue) {
    const { kind, at, steps, sum = [], flags } = clue, depth = shown(band, at), space = '\u00a0';
    if (kind === 'pair') return DIG_TEXT.solved([inSum(band.bottom), '\u2212', inSum(-steps[0]), '=', inSum(at)].join(space), depth);
    if (kind === 'row') return DIG_TEXT.solved([sum[0], '\u00b7', sum[1], '=', inSum(at)].join(space), depth);
    if (shares(kind)) return DIG_TEXT.solved([sum[0], ':', sum[1], '=', Math.abs(steps[0])].join(space), depth);
    if (kind === 'middle') return DIG_TEXT.wrong(depth);
    const way = steps.flatMap((step) => [step > 0 === !band.heights ? '+' : '\u2212', inSum(Math.abs(step))]); // deeper is more as a depth and less as a height
    return DIG_TEXT.solved([inSum(seen(band, flags[0].at)), ...way, '=', inSum(seen(band, at))].join(space), depth);
}

/** What the tag of a find says to a child of this grade. */
export function factFor({ id, fact }, grade) {
    const band = Object.keys(FACT_BANDS).find((name) => grade >= FACT_BANDS[name][0] && grade <= FACT_BANDS[name][1]);
    return DIG_FACTS[id][band]?.fact ?? fact;
}

/** The finds a child has made, from what is kept on the device (`finds`); anything else than { id: true } counts as none. */
export function knownOf(kept) {
    return kept && typeof kept === 'object' && !Array.isArray(kept) ? DIG_FINDS.filter((find) => kept[find.id] === true).map((find) => find.id) : [];
}
/** What is kept after a find: only ever more. */
export const keptWith = (kept, id) => ({ ...(kept && typeof kept === 'object' && !Array.isArray(kept) ? kept : {}), [id]: true });
/** Which page of the shelf shows a place's board. pages: as leaves() (src/page-turn.js) makes them out of the places; the first, if none does. */
export const leafOf = (pages, place) => Math.max(0, pages.findIndex(({ items }) => items.some(({ id }) => id === place)));
