// What a dragon wears and which horns it has (dragon.look.wears, .horns; data/dragonDressing.js): a small picture that was cut out of the painting of
// another species, laid on its head by the points that match in all paintings. Pure.
import { DRESSING, HEADS } from '../../data/dragonDressing.js';
import { POINTS } from '../../data/dragonPoints.js';
import { HORNS } from '../../data/dragonWears.js';
import { growsOn } from './heads/place.js';

const NET = 5; // rows and columns of the small net it bends with
const BROW = 0.24; // of the height of a turned view: there a smaller thing stays where it is
const HOLDS = ['horn', 'eye', 'snout', 'chin']; // these places of the head say where it goes

/** The names of what is laid on this dragon's head, the lowest first: its horns, then what it wears. What it was painted with it has already; what was drawn for it (drawn: true) it has not. */
export function wornBy({ species, look }) {
    const horns = Object.hasOwn(HORNS, look?.horns ?? '') ? HORNS[look.horns] : null, grown = growsOn(species, 'big'); // horns that grow (heads/) are not laid on
    return [...new Set([horns, look?.wears].flat())].filter((thing) => thing && Object.hasOwn(DRESSING, thing) && !(grown && DRESSING[thing].grows) && (DRESSING[thing].drawn || DRESSING[thing].of !== species));
}

/** The name of the horns a dragon has instead of its own, also where they were written down as something it wears; undefined: its own. */
export const hornsOf = (look) => look?.horns ?? Object.keys(HORNS).find((name) => [look?.wears].flat().includes(HORNS[name]));

/** The colours for one of these things: horns take on all that the dragon has, the rest only its mood. */
export const tintOn = ({ grows }, tint) => (grows ? tint : { matrix: tint.matrix });

/** The turn, size and shift that take the places `from` best to the places `to`. -> ([x, y]) => [x, y] */
export function fitOf(from, to) {
    const mean = (all) => [0, 1].map((k) => all.reduce((sum, at) => sum + at[k], 0) / all.length), [fx, fy] = mean(from), [tx, ty] = mean(to);
    let along = 0, across = 0, size = 0;
    from.forEach(([x, y], i) => {
        const a = x - fx, b = y - fy, c = to[i][0] - tx, d = to[i][1] - ty;
        along += a * c + b * d;
        across += a * d - b * c;
        size += a * a + b * b;
    });
    const cos = along / size, sin = across / size;
    return ([x, y]) => [tx + cos * (x - fx) - sin * (y - fy), ty + sin * (x - fx) + cos * (y - fy)];
}

/** thing: its name, view: 'side' or one of views.js. -> { points: in the cell it was painted in, uv, triangles }, null where it cannot be seen */
export function netOfThing(thing, view) {
    const { size: [wide, tall], pictures } = DRESSING[thing], picture = pictures[view];
    if (!picture) return null;
    const { from: [u, v, w, h], at: [left, top, right, bottom] } = picture, points = [], uv = [], triangles = [];
    for (let r = 0; r <= NET; r++) for (let c = 0; c <= NET; c++) {
        points.push([left + ((right - left) * c) / NET, top + ((bottom - top) * r) / NET]);
        uv.push((u + (w * c) / NET) / wide, (v + (h * r) / NET) / tall);
        if (r < NET && c < NET) { const i = r * (NET + 1) + c, below = i + NET + 1; triangles.push(i, i + 1, below, i + 1, below + 1, below); }
    }
    return { points, uv: Float32Array.from(uv), triangles };
}

/** The same net on a turned view of another species: moved to its head and as large as that. Null where it cannot be seen. */
export function netOnView(thing, species, view) {
    const net = netOfThing(thing, view);
    if (!net) return null;
    const [from] = HEADS[DRESSING[thing].of][view], [to, size] = HEADS[species][view];
    return { ...net, points: net.points.map(([x, y]) => [to + (x - from) * size, BROW + (y - BROW) * size]) };
}

/** The same net on a pose of another species, places as shares of its cell. */
export function netOnPose(thing, species, cell) {
    const from = POINTS[DRESSING[thing].of].stand, to = POINTS[species][cell], holds = HOLDS.filter((name) => from[name] && to[name]);
    const net = netOfThing(thing, 'side'), fit = fitOf(holds.map((name) => from[name]), holds.map((name) => to[name]));
    return { ...net, points: net.points.map(fit) };
}

/** What of all that (dressingOf in sheets.js) is to be seen in this picture, with its net there. -> [{ grows, tail: it hangs at the tail (tails/), behind, image, points, uv, triangles }] */
export const wornOn = (dressing, picture) => dressing.map(({ grows, tail = false, behind, on }) => { const net = on(picture); return net && { grows, tail, behind, ...net }; }).filter(Boolean);
