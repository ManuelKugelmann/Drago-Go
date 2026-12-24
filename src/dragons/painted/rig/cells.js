// Draws a dragon between two painted poses: both pictures bend towards each other, the second fades in over the first.
// The standing dragon stays on its bones meanwhile, so it neither stops nor jumps.
import { SHEET } from '../../../data/dragonArt.js';
import { swell } from '../body.js';
import { blendOf, fieldsBetween, netOver } from '../morph.js';
import { gapeOf } from '../mouth.js';
import { paintIris } from '../irises/draw.js';
import { netOnIris } from '../irises/place.js';
import { eyeNets, lidAt, seenThrough, turnSeated } from '../seated.js';
import { placesOf } from '../shape.js';
import { foldedOf, wingPlaces } from '../wings.js';
import { tintOn, wornOn } from '../worn.js';
import { drawRig } from './draw.js';
import { turnOf, unitOf } from './marks.js';
import { clean, drawer, FOOT, paintNet } from './tool.js';

const NECK_CARRIES = { horn: 1, eye: 1, snout: 1, chin: 1, nape: 0.3 }, HIP = 0.2; // which points go up with a longer neck; where the legs end, share of a cell
const HERE = [0, 0], CELL = 448; // px of a cell in the sheet, as in data/dragonMouths.js
const stayInside = ({ move: [, down] = HERE, ...spot }) => ({ ...spot, move: [0, down] }); // a lying dragon fills the picture from side to side
const jawOf = (index, [[x, y], line], open) => ({ eye: [((index % SHEET.columns) + x) / SHEET.columns, (Math.floor(index / SHEET.columns) + y) / SHEET.rows, SHEET.columns * CELL, SHEET.rows * CELL], gape: gapeOf(line, open), line: line.slice(2) });

const NEARER = { head: 0.014, reach: 0.22 }; // the head goes against the way of the eye that sees the scene, as in draw.js; shares of a cell

/**
 * parts: { image, rig }, image: the sheet, boxes and points: of the species, bend: (share of width, share of height, frame, cell) -> [dx, dy] as shares of the figure.
 * own: { body, mouth, line, spots, snout, dressed } as for drawRig; seated: [eye, line] of the mouth in the sitting picture; eyes: where its eyes are there (data/dragonSeatedEyes.js); lids: of lidsOf (eyes.js); iris: of irisOf (irises/); dressed: of dressingOf (sheets.js), what grows and lies on its head.
 * -> draw(frame, size, tint) with size: px per cell, for a pose or the way between two; it gives the same as drawRig, null without WebGL
 */
export function createMorph(parts, image, boxes, points, bend, own) {
    const fields = new Map(), nets = new Map(), [left, top, right, bottom] = parts.rig.box, stands = boxes.stand[3] - boxes.stand[1];
    const share = stands / (bottom - top); // of a cell, per px of the parts' painting
    const room = Math.max((right - left) * share, stands);

    // Where this dragon is rounder or slimmer and its head larger or smaller than painted, per pose.
    const places = Object.fromEntries(Object.entries(points).map(([cell, known]) => {
        const { eye, nape, haunch, chest = haunch } = known;
        const [l, , r, b] = boxes[cell], at = ([x, y], [u, v]) => [(x + u - l - r) / 2, (y + v) / 2 - b];
        return [cell, [[...at(haunch, chest), 0.21, own.body.belly], [...at(eye, eye), 0.27, own.body.head, 0, cell === 'sleep' || cell === 'stand' ? 0 : -own.body.neck * share], ...placesOf(cell === 'sleep' ? [...own.spots, ...own.snout].map(stayInside) : [...own.spots, ...own.snout], (name) => known[name] && at(known[name], known[name])),
            ...wingPlaces(cell, known, own.body.wings * foldedOf(own.body.wingShape)).map(([x, y, ...how]) => [...at([x, y], [x, y]), ...how])]];
    }));

    // The same points on this dragon: its build and its age move them, so the two pictures meet halfway. Standing its legs and its neck do that (pose.js).
    const grown = Object.fromEntries(Object.entries(points).map(([cell, known]) => {
        const [l, , r, b] = boxes[cell], middle = (l + r) / 2;
        return [cell, Object.fromEntries(Object.entries(known).map(([name, [x, y]]) => {
            const [u, v] = swell([x - middle, y - b], places[cell]);
            const up = cell === 'stand' ? share * (own.body.neck * (NECK_CARRIES[name] ?? 0) - own.body.short * Math.min(1, -v / HIP)) : 0;
            return [name, [u + middle, v + b - up]];
        }))];
    }));

    function fieldsOf(morph) {
        const key = `${morph.from} ${morph.to}`;
        if (!fields.has(key)) fields.set(key, fieldsBetween(boxes, grown, morph));
        return fields.get(key);
    }

    // The net of a picture with the way each of its points goes, worked out once.
    function netOf(cell, morph, field) {
        const key = morph ? `${cell} ${morph.from} ${morph.to}` : cell;
        if (!nets.has(key)) {
            const net = netOver(boxes[cell]), at = net.points.map((point) => swell(point, places[cell]));
            nets.set(key, { ...net, points: at, field, ways: field ? at.map(field) : null, worn: wornOn(own.dressed, cell).map((one) => bentLike(one, cell, field)) });
        }
        return nets.get(key);
    }

    // The net of what it wears, with the same bends as the picture under it.
    function bentLike({ points: spots, ...one }, cell, field) {
        const [l, t, r, b] = boxes[cell];
        const at = spots.map(([x, y]) => swell([x - (l + r) / 2, y - b], places[cell]));
        return { ...one, points: at, shares: spots.map(([x, y]) => [(x - l) / (r - l), (y - t) / (b - t)]), ways: field ? at.map(field) : null };
    }

    const eyes = own.eyes?.map((box, i) => ({ ...eyeNets(box), iris: own.iris?.eyes.sit[i] }));
    const stay = (irises = []) => irises.map((iris) => ({ iris, look: netOnIris(iris) })), still = own.iris ? { hungry: stay(own.iris.eyes.hungry), sit: stay(own.iris.eyes.sitFar) } : {}; // the eyes that do not move

    // Where its markings hang in the sheet.
    function marksIn(cell, index) {
        const [x, y] = points[cell].haunch, unit = unitOf(points);
        return { u: ((index % SHEET.columns) + x) / SHEET.columns, v: (Math.floor(index / SHEET.columns) + y) / SHEET.rows, wide: SHEET.columns / unit, tall: SHEET.rows / unit, turn: turnOf(points, cell) };
    }

    // The light iris over the painted one (irises/).
    function light({ iris, look: { shares, triangles } }, seen, { mood }, { placed, cell, net, zoom, tint, show, tool }) {
        if (iris) paintIris(tool, own.iris, iris, mood, { at: placed(bentLike({ points: shares }, cell, net.field)), seen, triangles, zoom, tint, show });
    }

    // Its iris goes where it looks, its lid comes down.
    function paintEye(eye, frame, { placed, cell, index, net, feet, zoom, tint, show, tool }) {
        const inSheet = (all) => Float32Array.from(all.flatMap(([u, v]) => [((index % SHEET.columns) + u) / SHEET.columns, (Math.floor(index / SHEET.columns) + v) / SHEET.rows]));
        const lay = (shares, from, triangles) => paintNet(tool, image, { at: placed(bentLike({ points: shares }, cell, net.field)), uv: inSheet(from), feet, triangles, zoom, tint, show });
        const seen = seenThrough(eye, frame.gaze.eye);
        lay(eye.look.shares, seen, eye.look.triangles);
        light(eye, seen, frame, { placed, cell, net, zoom, tint, show, tool });
        const { lid, slant } = own.lids, shut = Math.max(frame.lid, lid);
        if (shut > 0.02) { const { at, from } = lidAt(eye, shut, shut < 0.9 ? slant : 0); lay(at, from, eye.lid.triangles); }
    }

    function paintCell(tool, cell, frame, { size, side, tint, net, way, show }) {
        const [l, t, r, b] = boxes[cell], index = SHEET.cells.indexOf(cell), zoom = (2 * size) / side, living = eyes && cell === 'sit';
        const [px, py] = grown[cell].eye ?? HERE, eyeway = -NEARER.head * (frame.aside ?? 0), nearer = (x, y) => (eyeway ? eyeway * Math.exp(-((x - px + (l + r) / 2) ** 2 + (y - py + b) ** 2) / NEARER.reach ** 2) : 0);
        const placed = (one) => {
            const at = one.at ??= new Float32Array(one.points.length * 2);
            one.points.forEach(([x, y], i) => {
                const [u, v] = one.shares[i], [dx, dy] = bend(u, v, frame, cell), [wx, wy] = one.ways?.[i] ?? HERE;
                const [hx, hy] = living ? turnSeated([l + u * (r - l), t + v * (b - t)], points.sit, frame.gaze.head) : HERE;
                at[i * 2] = x + dx * (b - t) + way * wx + hx + nearer(x, y);
                at[i * 2 + 1] = y + dy * (b - t) + way * wy + hy;
            });
            return at;
        };
        net.uv ??= Float32Array.from(net.shares.flatMap(([u, v]) => [((index % SHEET.columns) + l + u * (r - l)) / SHEET.columns, (Math.floor(index / SHEET.columns) + t + v * (b - t)) / SHEET.rows]));
        const dressed = (behind) => { for (const one of net.worn) if (one.behind === behind) paintNet(tool, one.image, { at: placed(one), uv: one.uv, stays: true, triangles: one.triangles, zoom, tint: tintOn(one, tint), show }); };
        const feet = [((index % SHEET.columns) + (l + r) / 2) / SHEET.columns, (Math.floor(index / SHEET.columns) + b) / SHEET.rows];
        dressed(true);
        paintNet(tool, image, { at: placed(net), uv: net.uv, stays: true, feet, triangles: net.triangles, zoom, tint, show, marks: tint.marks ? marksIn(cell, index) : null, jaw: cell === 'sit' && frame.mouth > 0.01 ? jawOf(index, own.seated, frame.mouth) : null });
        if (living) for (const eye of eyes) paintEye(eye, frame, { placed, cell, index, net, feet, zoom, tint, show, tool });
        for (const eye of still[cell] ?? []) light(eye, eye.look.shares, frame, { placed, cell, net, zoom, tint, show, tool });
        dressed(false);
    }

    return function draw(frame, size, tint) {
        const tool = drawer();
        if (!tool) return null;
        const { morph } = frame;
        if (!morph) {
            const side = clean(tool, room * size);
            paintCell(tool, frame.cell, frame, { size, side, tint, net: netOf(frame.cell), way: 0, show: 1 });
            return { canvas: tool.canvas, side, floor: side * (1 - FOOT) };
        }
        const { first, second } = fieldsOf(morph), { gone, ...show } = blendOf(morph), side = clean(tool, room * size);
        if (show.first > 0) {
            if (morph.from === 'stand') {
                const warp = ([px, py]) => {
                    const x = (px - (left + right) / 2) * share, y = (py - bottom) * share, [dx, dy] = first([x, y]);
                    return [px + (gone * dx) / share, py + (gone * dy) / share];
                };
                drawRig(parts, frame, size * share, tint, { ...own, warp, show: show.first, over: side });
            } else paintCell(tool, morph.from, frame, { size, side, tint, net: netOf(morph.from, morph, first), way: gone, show: show.first });
        }
        if (show.second > 0) paintCell(tool, morph.to, frame, { size, side, tint, net: netOf(morph.to, morph, second), way: 1 - gone, show: show.second });
        return { canvas: tool.canvas, side, floor: side * (1 - FOOT) };
    };
}
