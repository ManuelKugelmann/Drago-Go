// The wild dragons are curious about the child: step by step they wander nearer, look around in between, and stop a little way off, each as shy as it is.
// They follow when the child goes on, more slowly than a child walks. Pure: a view (view/solid.js) is asked for the ground, the time is told.
import { hash } from './spawn.js';
import { groundAround, onTheWay } from './stroll.js';

/** So near the boldest comes and the shyest, metres: less than what the child reaches on foot (reach.js), so that every one of them can be met. */
const BOLD_M = 14, SHY_M = 38;
/** From so far away they notice the child. */
export const NOTICES_M = 230;
/** A step is worth it when it brings a dragon so much nearer; and so much room it leaves to every other dragon. */
const WORTH_M = 4, ROOM_M = 14;
/** So many are company enough: with them within these metres of the child the others keep where they are. */
const COMPANY = 4, COMPANY_M = 45;
/** It stands and looks for so long before it sets off, seconds, and walks so many metres in one. */
const LOOKS_S = [7, 16], SPEED = 3;
/** For a berry it sets off almost at once and runs; where no way leads there it flies, in a bow that rises by this share of the way, so many metres at the most. */
const HASTE = { runs: { looks: [0.3, 1.4], speed: 8.5 }, flies: { looks: [0.1, 0.5], speed: 24 } }, RISES = 0.22, HIGHEST_M = 30;

/** How near this one comes. seed: every dragon has its own. */
export const nearestOf = (seed) => BOLD_M + (hash(seed, 71) % (SHY_M - BOLD_M + 1));

/**
 * The next place on its way to the child: [x, y] in metres from where it stands, or null when it is near enough or nothing leads nearer.
 * child: { lat, lon }, or whatever else it goes to; others: [{ lat, lon }] the other dragons. nearest: so near it wants to get; company: with so many there it stays where it is.
 */
export function stepNearer(view, place, child, seed, others = [], { nearest = nearestOf(seed), company = COMPANY } = {}) {
    const ground = groundAround(view, place);
    if (!ground) return null;
    const [cx, cy] = ground.frame.toXY(child.lat, child.lon), away = Math.hypot(cx, cy);
    if (away > NOTICES_M || away - nearest < WORTH_M) return null;
    const apart = others.map(({ lat, lon }) => ground.frame.toXY(lat, lon)), left = ([x, y]) => Math.hypot(cx - x, cy - y);
    if (away > COMPANY_M && apart.filter((one) => left(one) <= COMPANY_M).length >= company) return null;
    const straight = Math.min(22, away - nearest), way = [(cx / away) * straight, (cy / away) * straight];
    const nearer = [way, ...ground.places].filter((spot) => left(spot) < away - WORTH_M && left(spot) >= nearest - 0.5 && apart.every(([x, y]) => Math.hypot(x - spot[0], y - spot[1]) >= ROOM_M));
    return nearer.sort((a, b) => left(a) - left(b)).find(ground.reaches) ?? null;
}

/** Where it is so many seconds after it decided to go to `spot`: as strollAt() of stroll.js, and `there`: it has arrived. nth: how many steps it has made. how: 'walks', 'runs' or 'flies'; `up`: so many metres over the ground. */
export function comesAt(seed, nth, seconds, [x, y], how = 'walks') {
    const { looks: [least, most], speed } = HASTE[how] ?? { looks: LOOKS_S, speed: SPEED }, looks = least + ((hash(seed, nth, 83) % 1000) / 1000) * (most - least);
    const way = onTheWay(seconds - looks, [x, y], speed), long = Math.hypot(x, y), share = way.gone / long;
    return { ...way, up: how === 'flies' ? 4 * share * (1 - share) * Math.min(HIGHEST_M, long * RISES) : 0 };
}
