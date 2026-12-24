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

/** How near this one comes. seed: every dragon has its own. */
export const nearestOf = (seed) => BOLD_M + (hash(seed, 71) % (SHY_M - BOLD_M + 1));

/**
 * The next place on its way to the child: [x, y] in metres from where it stands, or null when it is near enough or nothing leads nearer.
 * child: { lat, lon }; others: [{ lat, lon }] the other dragons.
 */
export function stepNearer(view, place, child, seed, others = []) {
    const ground = groundAround(view, place);
    if (!ground) return null;
    const [cx, cy] = ground.frame.toXY(child.lat, child.lon), away = Math.hypot(cx, cy), nearest = nearestOf(seed);
    if (away > NOTICES_M || away - nearest < WORTH_M) return null;
    const apart = others.map(({ lat, lon }) => ground.frame.toXY(lat, lon)), left = ([x, y]) => Math.hypot(cx - x, cy - y);
    if (away > COMPANY_M && apart.filter((one) => left(one) <= COMPANY_M).length >= COMPANY) return null;
    const straight = Math.min(22, away - nearest), way = [(cx / away) * straight, (cy / away) * straight];
    const nearer = [way, ...ground.places].filter((spot) => left(spot) < away - WORTH_M && left(spot) >= nearest - 0.5 && apart.every(([x, y]) => Math.hypot(x - spot[0], y - spot[1]) >= ROOM_M));
    return nearer.sort((a, b) => left(a) - left(b)).find(ground.reaches) ?? null;
}

/** Where it is so many seconds after it decided to go to `spot`: as strollAt() of stroll.js, and `there`: it has arrived. nth: how many steps it has made. */
export function comesAt(seed, nth, seconds, [x, y]) {
    const looks = LOOKS_S[0] + ((hash(seed, nth, 83) % 1000) / 1000) * (LOOKS_S[1] - LOOKS_S[0]);
    return onTheWay(seconds - looks, [x, y], SPEED);
}
