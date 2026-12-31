// What one dragon is like: slim or round, small and big-headed or grown up, and its nature. Pure.
import { FIRST_SKULL, HATCHLING, JUVENILE } from '../../data/dragonAges.js';
import { STATURES } from '../../data/dragonStatures.js';
import { NATURES, RUN } from '../../data/dragonMoods.js';
import { hashText, seeded } from '../random.js';
import { tuckOf } from './level.js';

const FED = 0.65; // so full a dragon looks as painted
const NEARER = 0.03; // the head stands a little nearer to us than the body
const YOUNG_HEAD = 0.27, GROWN_HEAD = -0.08, YOUNG_LEGS = 46, SHORTEST = 48; // share the head is larger, which it soon grows out of, or smaller, px of the painting the legs are shorter, and at most: else the feet are under the belly
const ROUND = 1, SLIM = 0.42; // at most this much wider or slimmer: chubby or slender, never fat or bony

const GROWN_OUT = 0.55; // a grown dragon has long legs and a long neck already: so much less its stature adds to them
const PAINTED = 780; // px of the painting, about: how tall the dragons are in it
const YOUNG_TALL = 0.68; // how tall the youngest is beside a grown one

const PLAIN = { neck: 0, legs: 0, belly: 0, head: 0, size: 1, pace: 1 }, NONE = [];
/** What its build adds: as in STATURES. */
export const statureOf = (look) => (Object.hasOwn(STATURES, look?.stature ?? '') ? STATURES[look.stature] : PLAIN);

const limit = (value, low, high) => Math.min(high, Math.max(low, value));

/** Its nature: one of the moods, the same for good. */
export const natureOf = (dragon) => NATURES[Math.floor(seeded((dragon.seed ^ hashText('nature')) >>> 0)() * NATURES.length)];

/** How far it is on its way from the child to the juvenile, 0..1. */
export function juvenileOf(growth = 0.3) {
    const way = limit((growth - JUVENILE.from) / (JUVENILE.to - JUVENILE.from), 0, 1);
    return way * way * (3 - 2 * way);
}

/** How much of a hatchling it still is, 1..0. */
export function hatchlingOf(growth = 1, until = HATCHLING) {
    const left = 1 - limit(growth / until, 0, 1);
    return left * left * (3 - 2 * left);
}
/** Spots of dragonAges.js, so much of them. */
export const partly = (spots, much) => (much ? spots.map(({ grow = 0, move: [right, down] = [0, 0], ...spot }) => ({ ...spot, grow: grow * much, move: [right * much, down * much] })) : NONE);

/**
 * growth: 0..1, fed: 0 (hungry for days) .. 1 (just eaten).
 * -> { belly: share it is wider (below 0: slimmer), head: share the whole head is larger (headSize.js, rig/pose.js), short: px the legs are shorter (below 0: longer), neck: px it is longer,
 *   wings: how many times as large as painted, spots: places that change with age and stature (as in data/dragonShapes.js), drawn: how much smaller it is drawn, so that it is no taller than before, pace: how much time a step takes it, tuck: how it holds its legs in the air (level.js) }
 */
export function bodyOf(dragon, { growth = 0.3, fed = FED } = {}) {
    const build = seeded((dragon.seed ^ hashText('build')) >>> 0)() * 2 - 1, young = 1 - limit(growth, 0, 1), older = juvenileOf(growth);
    const full = limit(0.55 * build + (fed > FED ? 0.6 * (fed - FED) / (1 - FED) : 0.8 * (fed - FED) / FED) + 0.2 * young - JUVENILE.slim * older, -1, 1);
    const built = statureOf(dragon.look), left = 1 - GROWN_OUT * older, neck = JUVENILE.neck * older + left * built.neck, legs = JUVENILE.legs * older + left * built.legs;
    return {
        belly: full * (full > 0 ? ROUND : SLIM) + built.belly, head: NEARER + YOUNG_HEAD * hatchlingOf(growth) + GROWN_HEAD * (1 - young) - JUVENILE.head * older + built.head, short: Math.min(SHORTEST, YOUNG_LEGS * young - legs),
        neck, wings: 1 + JUVENILE.wings * older, drawn: (built.size * PAINTED) / Math.max(PAINTED, PAINTED + neck + legs), pace: built.pace, fours: dragon.look?.gait === 'four', tuck: tuckOf(seeded((dragon.seed ^ hashText('tuck')) >>> 0)()),
        spots: partly(JUVENILE.spots, older).concat(partly(FIRST_SKULL.spots, FIRST_SKULL.painted * hatchlingOf(growth, FIRST_SKULL.until)), built.spots ?? NONE),
    };
}

/** How tall it is beside a grown one: it shoots up while it is young and slows down later. growth: 0..1 -> YOUNG_TALL..1 */
export const tallOf = (growth = 0.3) => YOUNG_TALL + (1 - YOUNG_TALL) * Math.sin((Math.PI / 2) * limit(growth, 0, 1));

/** How it walks: the way of its mood (dragonMoods.js), with quick short steps while it is young and a rocking one when it is round. runs: it hurries (RUN). -> { seconds, step, lift, bob, rock, stands, ahead } */
export function gaitOf({ seconds, step, lift, bob, rock, stands, ahead }, { belly, short, pace = 1 }, runs = false) {
    const young = Math.max(0, short / YOUNG_LEGS), heavy = Math.max(0, belly / ROUND);
    const walk = { seconds: seconds * pace * (1 - 0.16 * young + 0.12 * heavy), step: step * (1 - 0.14 * young), lift: lift * (1 - 0.15 * heavy), bob, rock: rock + 0.4 * young + 0.8 * heavy, stands, ahead };
    return runs ? { seconds: walk.seconds * RUN.seconds, step: walk.step * RUN.step, lift: walk.lift * RUN.lift, bob: walk.bob * RUN.bob, rock: walk.rock * RUN.rock, stands: RUN.stands, ahead: RUN.ahead } : walk;
}

export const NO_MORE = 14; // a place moves nothing that lies further away: less than a millionth of its strength is left there

/** Swells the places [x, y, reach, share] of a picture, or moves them by [.., right, down]; softly, so nothing around them tears. */
export function swell(point, places) {
    let x = point[0], y = point[1];
    // hundreds of points in every picture, and most lie far from most places: no exp for those, and nothing is unpacked
    for (let i = 0; i < places.length; i++) {
        const place = places[i], dx = x - place[0], dy = y - place[1], far = (dx * dx + dy * dy) / (place[2] * place[2]);
        if (far > NO_MORE) continue;
        const near = Math.exp(-far), share = place[3];
        x += (dx * share + (place[4] ?? 0)) * near;
        y += (dy * share + (place[5] ?? 0)) * near;
    }
    return [x, y];
}
