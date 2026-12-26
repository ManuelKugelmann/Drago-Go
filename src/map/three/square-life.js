// Where something stands on the paved squares and in the courtyards of a map piece (square-things.js). They go among the things of the piece as small buildings, so that
// trees, dragons and tufts of grass keep away from them as from every house. Pure.
import { distanceToLine, near } from '../tiles/ask.js';
import { hash } from '../spawn.js';
import { placeAt } from './box.js';
import { isFree } from './plants.js';
import { inside, longest, signedArea } from './rings.js';
import { SQUARE_THINGS } from './square-things.js';

/** Metres: fields of this side; room between a thing and the edge of the square, a thing and a place of the map (a berry bush, a bus stop); from one thing to the next. */
const FIELD = 4.5, EDGE = 1.4, FROM_PLACE = 6, APART = 11;
/** Smaller squares and yards stay empty; from WELL_FROM_M2 on there is a well in the most open place; a thing for so many square metres, so many at most. */
const LEAST_M2 = 90, WELL_FROM_M2 = 420, EVERY_M2 = 240, MOST = 7;
const ON_SQUARE = ['seats', 'stall', 'planters', 'seats', 'arbour', 'stall', 'planters'], IN_YARD = ['seats', 'arbour', 'planters', 'arbour', 'seats'];

const boxOf = (ring) => [0, 1].map((k) => Math.min(...ring.map((p) => p[k]))).concat([0, 1].map((k) => Math.max(...ring.map((p) => p[k]))));
/** The four corners, the middles of the sides and the middle. */
const POINTS = [-1, 0, 1].flatMap((u) => [-1, 0, 1].map((v) => [u, v]));

/** The outline of a round thing with a radius of 1. */
const ROUND = Array.from({ length: 10 }, (_, i) => [Math.cos((i * Math.PI) / 5), Math.sin((i * Math.PI) / 5)]);

/** The open land of a piece: { ring, holes, yard }. */
function openings(things) {
    const found = [];
    for (const { layer, kind, class: named, parts, props } of things) {
        if (kind !== 'area') continue;
        if (layer === 'transportation' && named === 'path' && props.subclass !== 'platform') for (const [ring, ...holes] of parts) found.push({ ring, holes, yard: false });
        if (layer === 'building' && !props.hide_3d && !props.render_min_height) for (const [, ...holes] of parts) for (const ring of holes) found.push({ ring, holes: [], yard: true });
    }
    return found.filter(({ ring }) => ring.length >= 3 && Math.abs(signedArea(ring)) >= LEAST_M2);
}

/** things: of one piece (tiles/decode.js); edges: [x0, y0, x1, y1] of the piece. -> the things that stand there, of the layer 'building', with props.thing: what it is, turn: the way it looks, pick: its number */
export function squareLife(things, [x0, y0, x1, y1], frame) {
    const taken = [], places = things.filter((one) => one.layer === 'poi').flatMap((one) => one.parts);
    for (const { ring, holes, yard } of openings(things)) {
        const box = boxOf(ring), about = things.filter((one) => near(one.box, (box[0] + box[2]) / 2, (box[1] + box[3]) / 2, Math.max(box[2] - box[0], box[3] - box[1]) / 2 + 12));
        const along = longest(ring), across = [-along[1], along[0]], area = Math.abs(signedArea(ring)), rings = [ring, ...holes], free = [];
        const spans = [along, across].map(([ax, ay]) => { const at = ring.map(([x, y]) => x * ax + y * ay); return [Math.min(...at), Math.max(...at)]; });
        for (let u = spans[0][0] + FIELD / 2; u < spans[0][1]; u += FIELD) {
            for (let v = spans[1][0] + FIELD / 2; v < spans[1][1]; v += FIELD) {
                const at = [along[0] * u + across[0] * v, along[1] * u + across[1] * v];
                // each piece fills its own part of a square that lies in two of them
                if (at[0] < x0 + 4 || at[1] < y0 + 4 || at[0] > x1 - 4 || at[1] > y1 - 4 || !inside(...at, ring)) continue;
                free.push({ at, room: Math.min(...rings.map((one) => distanceToLine(...at, [...one, one[0]]))) });
            }
        }
        const { lat, lon } = frame.toPlace(...ring[0]), pick = hash(Math.round(lat * 1e5), Math.round(lon * 1e5), 53), kinds = yard ? IN_YARD : ON_SQUARE;
        const fits = (kind, { at, room }, turn) => {
            const { half } = SQUARE_THINGS[kind], place = placeAt(at, turn);
            if (room < Math.min(...half) + EDGE) return false;
            if (taken.some((one) => Math.hypot(one.at[0] - at[0], one.at[1] - at[1]) < APART) || places.some(([x, y]) => Math.hypot(x - at[0], y - at[1]) < FROM_PLACE)) return false;
            return POINTS.every(([u, v]) => {
                const point = place(u * half[0], v * half[1]);
                return inside(...point, ring) && !holes.some((hole) => inside(...point, hole)) && rings.every((one) => distanceToLine(...point, [...one, one[0]]) >= EDGE) && isFree(about, ...point);
            });
        };
        const put = (kind, at, turn, n) => {
            const place = placeAt(at, turn), { half: [u, v], high, round } = SQUARE_THINGS[kind], outline = (round ? ROUND.map(([a, b]) => [a * u, b * v]) : [[-u, -v], [u, -v], [u, v], [-u, v]]).map(([a, b]) => place(a, b));
            taken.push({ at, thing: { layer: 'building', class: 'thing', kind: 'area', parts: [[outline]], box: boxOf(outline), props: { thing: kind, render_height: high, turn, pick: hash(pick, n, 59) } } });
        };
        const most = Math.min(MOST, Math.ceil(area / EVERY_M2));
        let count = 0;
        // of a square that lies in two pieces only the one in the southwest has a well
        if (!yard && area >= WELL_FROM_M2 && box[0] >= x0 && box[1] >= y0) {
            const middle = [...free].sort((a, b) => b.room - a.room).find((one) => fits('well', one, along));
            if (middle) put('well', middle.at, along, count++);
        }
        // the others in an order that is always the same and shows no rows
        for (const one of free.map((field, i) => ({ ...field, order: hash(pick, i, 61) })).sort((a, b) => a.order - b.order)) {
            if (count >= most) break;
            const kind = kinds[(pick + count) % kinds.length], turn = [along, across, along.map((n) => -n), across.map((n) => -n)][hash(pick, count, 67) % 4];
            if (fits(kind, one, turn)) put(kind, one.at, turn, count++);
        }
    }
    return taken.map(({ thing }) => thing);
}
