// When a dragon as a 3D form takes one of the postures of data/dragonPostures.js by itself, and how long it keeps it: first it turns there, then it settles into it, and before anything else begins it leaves it again.
// Pure: seconds and chance are handed in.
import { FOUR_POSTURES, POSED, POSED_AFTER, POSED_FIRST, POSED_FOR, POSED_SPARED, POSTURES, SITTING_POSTURES } from '../../data/dragonPostures.js';

const KINDS = { stand: POSTURES, fours: FOUR_POSTURES, sit: SITTING_POSTURES };
const TAKES = 0.9, LEAVES = 0.7, GIVES_UP = 0.3; // seconds until it is in one, out of it, and out of it when something else begins

const some = ([least, more], chance) => least + more * chance();
const smooth = (t) => t * t * (3 - 2 * t);
const towards = (value, goal, by) => (value < goal ? Math.min(goal, value + by) : Math.max(goal, value - by));

export const createPostured = (chance) => ({ chance, now: null, last: null, in: null });

/** Which ones it may take. fits: { fours: it goes on four legs, lively: it has room and nobody waits for it, busy: it speaks, or there is something to look at } */
export function posturesFor(kind, { fours, lively, busy }) {
    return Object.entries(KINDS[kind] ?? {}).filter(([, row]) => (lively || !row.lively) && !(busy && silentOf(row)) && !(fours && row.hands)).map(([name]) => name);
}
const silentOf = ({ silent = false, lively = false }) => silent || lively;

/** kind: 'stand' (on two legs), 'fours' or 'sit', what it is at; free: nothing else keeps it; turns: it is still turning round on the spot; side: 1 its left side is seen, -1 its right one; the rest as of posturesFor(); spared: the device has little to give */
export function stepPostured(postured, { kind, free, turns, side, spared, ...fits }, dt) {
    const { now, chance } = postured;
    if (now) {
        now.left -= dt;
        const stays = free && now.kind === kind && now.left > 0 && !(fits.busy && now.silent), by = dt / (stays ? TAKES : free ? LEAVES : GIVES_UP);
        now.faces = towards(now.faces, fits.busy ? 0 : 1, dt / GIVES_UP);
        now.much = stays && !turns ? Math.min(1, now.much + by) : stays ? now.much : Math.max(0, now.much - by);
        if (stays || now.much > 0) return;
        Object.assign(postured, { now: null, in: some(POSED_AFTER, chance) * (spared ? POSED_SPARED : 1) });
    }
    if (!POSED.shown || !free) return;
    postured.in = (postured.in ?? some(POSED_FIRST, chance)) - dt;
    if (postured.in > 0) return;
    const all = posturesFor(kind, fits), others = all.filter((name) => name !== postured.last), name = (others.length ? others : all)[Math.floor(chance() * (others.length || all.length))];
    if (!name) return;
    const row = KINDS[kind][name];
    postured.last = name;
    postured.now = { name, kind, side, much: 0, faces: fits.busy ? 0 : 1, left: some(row.seconds ?? POSED_FOR, chance), turned: some(row.turned, chance), silent: silentOf(row), aside: row.aside ?? false };
}

/** What of that shows in a frame of motion.js: { name, kind, side: it began on, which it keeps until it is over, much: 0..1, faces: 0..1 how much its face goes where the posture turns it, and not to what it looks at }, or nothing. */
export const posturedIn = ({ now }) => (now?.much ? { name: now.name, kind: now.kind, side: now.side, much: smooth(now.much), faces: now.faces } : null);
