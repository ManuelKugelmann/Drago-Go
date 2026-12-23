// Wings larger or smaller than painted (dragon.look.wings, sizes in data/dragonWears.js). They grow from where they sit
// on the back, so they stay in their place in every pose and every view. Pure.
import { WINGS } from '../../data/dragonWears.js';

// Where a wing begins, seen from the nape, and the middle of the folded one, seen from there; shares of a cell of the sheet.
const ROOTS = { sleep: [-0.031, 0.027], sit: [-0.054, 0.031], hungry: [-0.04, 0.022] }, FOLDED = [-0.09, -0.015];
const REACH = 0.16; // how far round its middle a wing is changed
const EDGE = 0.58, SOFT = 0.12; // no wing goes further to the side than this: there the picture of a walking dragon ends; so long before that it slows down
const BACK = 0.1, SHOULDER = 0.62; // from the front and from behind: how far beside the middle and how high it begins, shares of the height

const ramp = (value, from, to) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };

/** How many times as large as painted its wings are. */
export const wingsOf = (look) => (Object.hasOwn(WINGS, look?.wings ?? '') ? WINGS[look.wings] : 1);

/** -> places for swell() (body.js) in a picture of the sheet that is not drawn from the parts. known: its spots (data/dragonPoints.js), size: of wingsOf */
export function wingPlaces(cell, known, size) {
    if (size === 1 || !ROOTS[cell]) return [];
    const root = ROOTS[cell].map((by, k) => known.nape[k] + by);
    const middle = known.wingTop ? root.map((at, k) => (at + known.wingTop[k] + known.wingTip[k]) / 3) : root.map((at, k) => at + FOLDED[k]);
    return [[...middle, REACH, size - 1, ...middle.map((at, k) => (size - 1) * (at - root[k]))]];
}

// How far beside the middle a place comes that would go to `far`: it nears the edge and never gets there; what was painted further out stays.
const within = (far, away, edge) => { const free = edge - SOFT; return far <= free ? far : Math.max(Math.min(far, away), free + SOFT * (1 - Math.exp((free - far) / SOFT))); };

/** The same for the views in views.js, [x, y] as in bendView(). -> how far the place goes: [right, up] */
export function wingShift([x, y], view, size) {
    if (size === 1) return [0, 0];
    const middle = view === 'halfBack' ? -0.04 : 0, out = x - middle, away = Math.abs(out), side = out < 0 ? -1 : 1;
    const open = ramp(away, 0.15, 0.4), high = 0.71 + 0.25 * ramp(away, 0.24, 0.5); // beside the body only between arm and ear, further out all there is
    const here = ramp(away, BACK, BACK + 0.09) * ramp(y, 0.55 - 0.45 * open, 0.63 - 0.2 * open) * (1 - ramp(y, high, high + 0.15));
    // half from behind the tail is raised beside the right wing, which has room only upwards
    const crowded = view === 'halfBack' && side > 0 ? 1 - ramp(out, 0.24, 0.38) : 1, wide = view === 'halfBack' && side > 0 ? 0.3 : 1;
    return [side * here * crowded * wide * (within(BACK + size * (away - BACK), away, EDGE - side * middle) - away), here * crowded * (size - 1) * (y - SHOULDER)];
}
