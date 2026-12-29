// "Obstsalat": the fruit in the air, the stroke that cuts it, the bowl. Pure: time comes in seconds, chance from `random`.
// Places are shares: x from the left edge (0) to the right one (1), up from under the picture (0) to as high as fruit may fly (1).
import { isMade, worth, FULL } from './rules.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';

export const KINDS = ['apple', 'orange', 'melon', 'kiwi', 'plum', 'lemon', 'peach'];
// The child's own harvest that can be cut as fruit (ids of GOODS in data/market.js), and how many kinds fly in a round with it at the least:
// one or two kinds alone would fly side by side with the same picture.
export const OWN_KINDS = ['fig', 'nut', 'berry'];
const POOL = 5;

/** The kinds that fly in a round. fruits: what the world gives (playGame's `fruits`), or nothing: then, and with nothing of it that can be cut, today's fruit. */
export function kindsFor(fruits, random) {
    const own = OWN_KINDS.filter((kind) => (fruits ?? []).includes(kind));
    return own.length ? [...own, ...shuffled(random, KINDS).slice(0, POOL - own.length)] : KINDS;
}
/** How near a fruit is: the near ones are larger and pass before the far ones. */
export const DEPTHS = [0.88, 1, 1.12];

// seconds a fruit is in the air, how many at once, seconds between two
const LEVELS = [
    { from: 1, flight: 5, most: 2, gap: 1.5 },
    { from: 3, flight: 4.5, most: 3, gap: 1.25 },
    { from: 5, flight: 4.1, most: 3, gap: 1.05 },
    { from: 8, flight: 3.8, most: 4, gap: 0.95 },
];
export const levelFor = (grade) => LEVELS.findLast((level) => level.from <= (Math.round(Number(grade)) || 1)) ?? LEVELS[0];

const READ = { free: 6, sign: 0.05, most: 1.2 }; // long words fly longer: seconds for every letter after the first few
const SHOW = 2;            // seconds the order stands alone before the first fruit comes
const SHOW_CALM = 0.4;
const SLOWLY = { for: 1.7, pace: 0.3 }; // after a wrong cut all flies slowly, so there is time to read why
const HALF = 2.2;          // seconds two halves are seen
const STROKE_GAP = 0.45;   // seconds after which the next cut is a new stroke, even if the finger never left
const AFTER = 0.9;         // seconds between the last fruit of an order and the next order
const AFTER_MISSED = 3;    // the same when the dragon names what else was right
const HANG = 6;     // in calm mode so many hang on the branches at once
const ROWS = [0.86, 0.36, 0.1]; // so high hang those of one branch, from the top
const wideOf = (run) => Math.min(run.lanes, 3);
/** How high the fruit of each branch hangs in calm mode. */
export const rowsOf = (run) => ROWS.slice(0, Math.ceil(HANG / wideOf(run)));
export const REACH = 0.82; // so near to its middle, in radii, a stroke has to come

const flightOf = (level, text) => level.flight + Math.min(READ.most, Math.max(0, text.replace('\n', '').length - READ.free) * READ.sign);

/** calm: the fruit hangs still instead of flying. lanes: how many stand side by side (set by the screen's width). fruits: see kindsFor. run.pieces: the right fruit in all the bowls that were made; a spoilt bowl gives none. */
export function createRun({ orders, grade, random, calm = false, lanes = 3, fruits = null }) {
    const run = { orders, calm, lanes, random, pool: kindsFor(fruits, random), pieces: 0, cuts: 0, level: levelFor(grade), index: -1, made: 0, time: 0, slow: 0, fruit: [], halves: [], queue: [], notes: [], filled: 0, wrong: 0, missed: [], next: 0, stroke: { count: 0, last: -9 }, done: false, ids: 0, kinds: [], lane: -1 };
    nextOrder(run);
    return run;
}

export const orderOf = (run) => run.orders[run.index];

function nextOrder(run) {
    run.index += 1;
    if (run.index >= run.orders.length) { run.index = run.orders.length - 1; run.done = true; run.notes.push({ kind: 'end' }); return; }
    Object.assign(run, { queue: [...orderOf(run).items], filled: 0, cuts: 0, wrong: 0, missed: [], next: run.time + (run.calm ? SHOW_CALM : SHOW), over: null });
    run.notes.push({ kind: 'order' });
}

function kindFor(run) {
    if (!run.kinds.length) run.kinds = shuffled(run.random, run.pool);
    const flying = new Set(run.fruit.map((one) => one.kind)), fresh = run.kinds.findLastIndex((kind) => !flying.has(kind)); // not the same picture twice in the air, if it can be helped
    return run.kinds.splice(fresh < 0 ? run.kinds.length - 1 : fresh, 1)[0];
}

function launch(run) {
    const item = run.queue.shift(), taken = new Set(run.fruit.map((one) => one.lane));
    const free = Array.from({ length: run.lanes }, (_, lane) => lane).filter((lane) => !taken.has(lane));
    const far = free.filter((lane) => Math.abs(lane - run.lane) > 1), lane = pick(run.random, far.length ? far : free); // not right beside the one before
    run.lane = lane;
    const middle = (lane + 0.5) / run.lanes, flight = flightOf(run.level, item.text);
    run.fruit.push({ id: ++run.ids, item, kind: kindFor(run), lane, depth: pick(run.random, DEPTHS), born: run.time, flight, x: middle, drift: (0.5 - middle) * 0.16 + (run.random() - 0.5) * 0.05, peak: 0.76 + run.random() * 0.24, tilt: (run.random() - 0.5) * 0.3, spin: (run.random() - 0.5) * 0.16 });
    run.notes.push({ kind: 'up' });
}

function hang(run) {
    const wide = wideOf(run), places = shuffled(run.random, Array.from({ length: HANG }, (_, i) => i));
    for (const item of run.queue.splice(0, HANG)) {
        const place = places.pop(), row = Math.floor(place / wide);
        run.fruit.push({ id: ++run.ids, item, kind: kindFor(run), lane: place, depth: 1, born: run.time, flight: Infinity, x: (place % wide + 0.5) / wide, drift: 0, peak: ROWS[row], tilt: 0, spin: 0 });
    }
}

/** Where a fruit is now -> { x, up, turn, share: of its flight } */
export function placeOf(run, one) {
    if (run.calm) return { x: one.x, up: one.peak, turn: 0, share: 0.5 };
    const share = (run.time - one.born) / one.flight;
    return { x: one.x + one.drift * (share - 0.5), up: one.peak * 4 * share * (1 - share), turn: one.tilt + one.spin * share, share };
}

/** seconds pass. What happens goes into run.notes. */
export function advance(run, seconds) {
    if (run.done) return;
    const dt = seconds * (run.slow > 0 ? SLOWLY.pace : 1);
    run.slow = Math.max(0, run.slow - seconds);
    run.time += dt;
    run.halves = run.halves.filter((half) => run.time - half.born < HALF);
    for (const one of run.fruit) if (run.time - one.born >= one.flight) { one.gone = true; if (one.item.right) run.missed.push(one.item.text); }
    run.fruit = run.fruit.filter((one) => !one.gone);
    if (run.calm) {
        if (run.fruit.length && !run.fruit.some((one) => one.item.right)) run.fruit = []; // all that is right is cut: the rest is taken away
        if (!run.fruit.length && run.queue.length && run.time >= run.next) hang(run);
    } else if (run.queue.length && run.time >= run.next && run.fruit.length < Math.min(run.level.most, run.lanes)) {
        launch(run);
        run.next = run.time + run.level.gap * (0.85 + run.random() * 0.3);
    }
    if (run.queue.length || run.fruit.length || run.time < run.next) return;
    run.over ??= run.time;
    if (run.over === run.time) { const made = isMade(run); if (made) { run.made += 1; run.pieces += run.cuts; } run.notes.push({ kind: 'bowl', made, missed: run.missed }); }
    if (run.time - run.over >= (run.missed.length ? AFTER_MISSED : AFTER)) nextOrder(run);
}

/** The finger is down anew: what it cuts from now on is one stroke. */
export function beginStroke(run) { run.stroke = { count: 0, last: -9 }; }

/** One fruit is cut along `angle` (radians, on the screen). -> the note, or null */
export function cut(run, id, angle) {
    const at = run.fruit.findIndex((one) => one.id === id);
    if (run.done || at < 0) return null;
    const [one] = run.fruit.splice(at, 1), where = placeOf(run, one), { item } = one;
    if (run.time - run.stroke.last > STROKE_GAP) run.stroke.count = 0;
    run.stroke.last = run.time;
    let inStroke = 0;
    if (item.right) { inStroke = run.stroke.count += 1; run.filled += worth(inStroke); run.cuts += 1; } else { run.wrong += 1; run.slow = SLOWLY.for; run.stroke.count = 0; }
    run.halves.push({ ...one, ...where, born: run.time, angle, right: item.right, way: integer(run.random, 0, 1) ? 1 : -1 });
    const note = { kind: item.right ? 'right' : 'wrong', item, inStroke, x: where.x, up: where.up, full: item.right && run.filled >= FULL && run.filled - worth(inStroke) < FULL };
    run.notes.push(note);
    return note;
}

/** Does the way from a to b pass through a round thing? All in the same unit. -> { near: 0 through the middle .. 1 at the reach } or null */
export function crosses(a, b, middle, radius) {
    const dx = b.x - a.x, dy = b.y - a.y, long = dx * dx + dy * dy;
    const t = long ? Math.max(0, Math.min(1, ((middle.x - a.x) * dx + (middle.y - a.y) * dy) / long)) : 0;
    const far = Math.hypot(a.x + dx * t - middle.x, a.y + dy * t - middle.y) / (radius * REACH);
    return far <= 1 ? { near: far } : null;
}
