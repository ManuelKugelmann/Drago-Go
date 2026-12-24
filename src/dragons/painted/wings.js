// Wings larger or smaller than painted (dragon.look.wings, sizes in data/dragonWears.js). They grow from where they sit
// on the back, so they stay in their place in every pose and every view. Pure.
import { NARROWED, WINGS, WING_SHAPES } from '../../data/dragonWears.js';

// Where a wing begins, seen from the nape, and the middle of the folded one, seen from there; shares of a cell of the sheet.
const ROOTS = { sleep: [-0.031, 0.027], sit: [-0.054, 0.031], hungry: [-0.04, 0.022] }, FOLDED = [-0.09, -0.015];
const MOST = 1.6, MOST_TURNED = 1.4; // times as large as painted
const REACH = 0.16; // how far round its middle a wing is changed
const BACK = 0.1, SHOULDER = 0.62; // from the front and from behind: how far beside the middle and how high it begins, shares of the height

const ramp = (value, from, to) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };

/** How many times as large as painted its wings are. */
export const wingsOf = (look) => (Object.hasOwn(WINGS, look?.wings ?? '') ? WINGS[look.wings] : 1);

/**
 * The same with what its age adds (grown: of bodyOf). Seen from the front or from behind (turned) there is no wing on its own to
 * stretch, only the whole picture: there age adds half as much, and more than MOST_TURNED would fold it.
 */
export const wingsAt = (grown, look, turned) => Math.min(turned ? MOST_TURNED : MOST, (turned ? (1 + grown) / 2 : grown) * wingsOf(look));

/** Its shape: how many times as long and as wide as painted; null: as painted. */
export const wingShapeOf = (look) => (Object.hasOwn(WING_SHAPES, look?.wingShape ?? '') ? WING_SHAPES[look.wingShape] : null);

/** The way from the root of a painted wing to its tip, for shaped(). -> [right, down], one long */
export function axisOf(points, [rootX, rootY]) {
    const ways = points.map(([x, y]) => [x - rootX, y - rootY]), [x, y] = ways.reduce((far, way) => (Math.hypot(...way) > Math.hypot(...far) ? way : far)), long = Math.hypot(x, y);
    return [x / long, y / long];
}

/** Where a point of the painted wing lies in one of that shape. It grows from the same root. */
export function shaped([x, y], [rootX, rootY], [ax, ay], { long, wide }) {
    const dx = x - rootX, dy = y - rootY, along = (dx * ax + dy * ay) * long, across = (dy * ax - dx * ay) * wide;
    return [rootX + along * ax - across * ay, rootY + along * ay + across * ax];
}

/** How wide they are drawn from half behind, a share of what was painted. */
export const narrowedOf = (species) => (Object.hasOwn(NARROWED, species) ? NARROWED[species] : 1);

/** Folded there is nothing to stretch along a wing: another shape is only as much larger or smaller as a whole. */
export const foldedOf = (shape) => (shape ? Math.sqrt(shape.long * shape.wide) : 1);

/** -> places for swell() (body.js) in a picture of the sheet that is not drawn from the parts. known: its spots (data/dragonPoints.js), size: of wingsOf */
export function wingPlaces(cell, known, size) {
    if (size === 1 || !ROOTS[cell]) return [];
    const root = ROOTS[cell].map((by, k) => known.nape[k] + by);
    const middle = known.wingTop ? root.map((at, k) => (at + known.wingTop[k] + known.wingTip[k]) / 3) : root.map((at, k) => at + FOLDED[k]);
    return [[...middle, REACH, size - 1, ...middle.map((at, k) => (size - 1) * (at - root[k]))]];
}

/** The same for the views in views.js, [x, y] as in bendView(). Large wings only get taller there: as painted they reach almost to the side of a walking dragon's picture. narrowed: of narrowedOf, flat: of wingShapeOf, how wide -> how far the place goes: [right, up] */
export function wingShift([x, y], view, size, narrowed = 1, flat = 1) {
    const width = Math.min(1, size) * (view === 'halfBack' ? narrowed : 1);
    if (size * flat === 1 && width === 1) return [0, 0];
    const middle = view === 'halfBack' ? -0.04 : 0, out = x - middle, away = Math.abs(out), side = out < 0 ? -1 : 1;
    const open = ramp(away, 0.15, 0.4), high = view === 'halfBack' ? 0.71 + 0.25 * ramp(away, 0.24, 0.5) : 0.66 + 0.3 * ramp(away, 0.2, 0.55); // the cheeks are no wings: beside the body only between arm and ear, further out all there is
    const here = ramp(away, BACK, BACK + 0.09) * ramp(y, 0.55 - 0.45 * open, 0.63 - 0.2 * open) * (1 - ramp(y, high, high + 0.15));
    // half from behind the tail is raised beside the right wing, which has room only upwards
    const crowded = view === 'halfBack' && side > 0 ? 1 - ramp(out, 0.24, 0.38) : 1, wide = view === 'halfBack' && side > 0 ? 0.3 : 1;
    return [side * here * crowded * wide * (width - 1) * (away - BACK), here * crowded * (size * flat - 1) * (y - SHOULDER)];
}
