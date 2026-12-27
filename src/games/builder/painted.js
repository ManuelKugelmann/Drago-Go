// The painted banks, shores and water of a land, laid into the still layers of backdrop.js: one sheet for each land, public/art/builder/land-<land>.webp
// (scripts/build-bridge-lands.py), and the strokes of the water, builder/water.webp. A bank is as long as a wide window needs it; its road, its edge at
// the gap and its foot lie exactly where the bridge has them. Where a land has no sheet, or it is not there yet, backdrop.js draws everything itself.
import { picture } from './art.js';
import { WATER } from './crossing.js';
import { EYE, GORGE, horizonOf, nearOf } from './eye.js';
import { toX, toY } from './view.js';

const CELL = 56, WIDE = 1456, HIGH = 1020; // px of a cell in the sheet, and how wide and high it is
const ROW = { left: [0, 291], right: [295, 291], top: [590, 34], far: [628, 160], near: [846, 170] }; // from which line on, so many lines
const ROCK = { x: 875, y: 628, wide: 156, high: 128, top: 8 }, STONE = { x: 1051, y: 628, wide: 52, high: 214 }, LEDGE = { x: [1123, 1197], y: 628, wide: 54, high: 44, out: 27, top: 11 }; // the rock in the water, the standing stone and the two ledges; top: px over the rock's flat top; out: px a ledge stands out into the gap, top: from its upper edge to the bolt
const ROAD = 28, FOOT = 269, PAST = 14; // px in the row of a bank: the road's height, the line of the water, and what is kept free past its edge at the gap
const TOP_BLADES = 9, FAR = { wide: 855, line: 150, larger: 1.15 }, NEAR = { edge: 10, least: 0.62, most: 0.75, deep: 150 };
const SIDE = { left: 6, right: 6.6, ahead: 0.3, long: 0.6 }; // the side of a bank that faces the gap shows the cliffs of the other bank, from so many cells of its row on; so many cells of it lie before the bridge. long: cells of the picture for a cell of the way back
const SEA = { wide: 640, high: 208, lines: 20, strip: 3, largest: 1.1 }; // the strokes: lines of them for a cell of the way back, laid in strips of so many px, before the bridge not larger than that

/** What a sheet has to keep to, for the test. */
export const SHEET = { cell: CELL, wide: WIDE, high: HIGH, road: ROAD, foot: FOOT };

/** The sheet of this land, null where there is none or it is not there yet. */
export const sheetOf = (theme, ready) => (theme.painted ? picture(`builder/land-${theme.painted}`, ready) : null);

/** The front of a bank: turf, cliffs and foam. side: -1 the left one, 1 the right one. A window wider than the painting sees it once more, far outside. */
export function bankPicture(ctx, sheet, view, side, outside) {
    const by = view.cell / CELL, [from, high] = side < 0 ? ROW.left : ROW.right, edge = toX(view, side < 0 ? 0 : view.gap), top = toY(view, 0) - ROAD * by, wide = WIDE * by;
    const first = side < 0 ? edge + PAST * by - wide : edge - PAST * by;
    for (let n = Math.ceil(Math.max(0, side < 0 ? first - outside : outside - first - wide) / (wide - 40 * by)); n >= 0; n--) ctx.drawImage(sheet, 0, from, WIDE, high, first + side * n * (wide - 40 * by), top, wide, high * by);
}

/** The side of a bank that faces the gap, smaller towards the far shore, dark near the eye and paler in the haze of the distance. */
export function sidePicture(ctx, sheet, view, side, haze) {
    const { cell, width } = view, by = cell / CELL, [from] = side < 0 ? ROW.right : ROW.left, start = side < 0 ? SIDE.left : WIDE / CELL - SIDE.right;
    const middle = width / 2, edge = toX(view, side < 0 ? 0 : view.gap), level = horizonOf(view), across = (back) => middle + (edge - middle) * nearOf(back), top = toY(view, 0) - ROAD * by;
    const canvas = document.createElement('canvas'), ratio = ctx.getTransform().a, into = canvas.getContext('2d'), left = Math.min(across(-SIDE.ahead), across(GORGE)) - 2;
    canvas.width = Math.ceil((Math.abs(across(-SIDE.ahead) - across(GORGE)) + 4) * ratio);
    canvas.height = Math.ceil(toY(view, WATER) * ratio); // it ends at the water
    into.setTransform(ratio, 0, 0, ratio, -left * ratio, 0);
    const slices = Math.ceil(canvas.width / 2), each = (GORGE + SIDE.ahead) / slices, long = SIDE.long * CELL * (GORGE + SIDE.ahead);
    const wall = document.createElement('canvas'), flat = wall.getContext('2d'); // the wall seen straight on, one px for a slice
    wall.width = slices;
    wall.height = FOOT;
    flat.imageSmoothingQuality = 'high';
    flat.setTransform(-side, 0, 0, 1, side < 0 ? 0 : slices, 0);
    flat.drawImage(sheet, start * CELL - (side < 0 ? 0 : long), from, long, FOOT, 0, 0, slices, FOOT);
    for (let i = 0; i < slices; i++) {
        const back = -SIDE.ahead + i * each, near = nearOf(back + each / 2), a = across(back), b = across(back + each);
        into.drawImage(wall, i, 0, 1, FOOT, Math.min(a, b) - 0.4, level + (top - level) * near, Math.abs(b - a) + 0.8, FOOT * by * near);
    }
    into.globalCompositeOperation = 'source-atop';
    const air = into.createLinearGradient(across(0), 0, across(GORGE), 0);
    haze.forEach((colour, i) => air.addColorStop(i / (haze.length - 1), colour));
    into.fillStyle = air;
    into.fillRect(left, 0, canvas.width / ratio, canvas.height / ratio);
    ctx.drawImage(canvas, left, 0, canvas.width / ratio, canvas.height / ratio);
    foamAway(ctx, view, across);
}

// The foam along the foot of a side: flat strokes of many lengths, the smaller the farther away.
function foamAway(ctx, view, across) {
    const level = horizonOf(view), low = toY(view, WATER) - level;
    ctx.save();
    for (let back = 0, i = 0; back < GORGE; i++) {
        const long = 0.5 + 1.1 * ((i * 0.618) % 1), end = Math.min(GORGE, back + long), thick = view.cell * nearOf(back) * (0.05 + 0.06 * ((i * 0.382) % 1)), at = (z) => [across(z), level + low * nearOf(z)];
        const [ax, ay] = at(back), [bx, by] = at(end), out = Math.sign(view.width / 2 - ax) * thick;
        ctx.fillStyle = `rgb(236 246 248 / ${0.8 - 0.35 * ((i * 0.27) % 1)})`;
        ctx.beginPath(); // a lens along the rock, its belly towards the water
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo((ax + bx) / 2 + out * 2.4, (ay + by) / 2 + thick, bx, by);
        ctx.quadraticCurveTo((ax + bx) / 2 - out * 0.3, (ay + by) / 2, ax, ay);
        ctx.fill();
        back = end + 0.12;
    }
    ctx.restore();
}

/** The ground on top of a bank, from the road back to its far edge. out: px where the picture ends. */
export function topPicture(ctx, sheet, view, side, out) {
    const { cell, width } = view, edge = toX(view, side < 0 ? 0 : view.gap), middle = width / 2, near = nearOf(GORGE), top = toY(view, 0), back = horizonOf(view) + EYE.up * cell * near, far = middle + (edge - middle) * near;
    const [from, high] = ROW.top, by = (top - back) / (high - TOP_BLADES), lift = TOP_BLADES * by;
    ctx.save();
    ctx.beginPath();
    for (const [x, y] of [[out, top + 2], [edge, top + 2], [edge, top], [far, back], [far, back - lift], [out, back - lift]]) ctx.lineTo(x, y);
    ctx.clip();
    const wide = WIDE * (cell / CELL), start = side < 0 ? Math.max(edge, far) - wide : Math.min(edge, far);
    for (let n = 0; n * wide < Math.abs(out - edge) + wide; n++) ctx.drawImage(sheet, 0, from, WIDE, high, start + side * n * wide, back - lift, wide, top - back + lift + 2);
    ctx.restore();
}

/** Turf of the ground on a bank, laid over the foot of what stands on it at x: `wide` px, near: how much smaller it is there. */
export function turfPicture(ctx, sheet, view, x, foot, wide, near) {
    const by = (view.cell / CELL) * near, ratio = ctx.getTransform().a, high = TOP_BLADES + 5, canvas = document.createElement('canvas'), into = canvas.getContext('2d'), long = Math.min(WIDE, wide / by);
    canvas.width = Math.ceil(wide * ratio);
    canvas.height = Math.ceil(high * by * ratio);
    into.drawImage(sheet, Math.abs(x * 7.3) % (WIDE - long), ROW.top[0], long, high, 0, 0, canvas.width, canvas.height);
    into.globalCompositeOperation = 'destination-in'; // it goes over into the ground to all sides
    into.setTransform(canvas.width / 2, 0, 0, canvas.height, canvas.width / 2, 0);
    const soft = into.createRadialGradient(0, 0.45, 0, 0, 0.45, 1);
    for (const [at, share] of [[0, 1], [0.5, 1], [1, 0]]) soft.addColorStop(at, `rgb(0 0 0 / ${share})`);
    into.fillStyle = soft;
    into.fillRect(-1, 0, 2, 1);
    ctx.drawImage(canvas, x - wide / 2, foot - TOP_BLADES * by, wide, high * by);
}

/** The ledge under the road that carries a bolt at the gap, its height y in cells. */
export function ledgePicture(ctx, sheet, view, side, y) {
    const by = view.cell / CELL, edge = toX(view, side < 0 ? 0 : view.gap), { x, y: from, wide, high, out, top } = LEDGE;
    ctx.drawImage(sheet, x[side < 0 ? 0 : 1], from, wide, high, edge - (side < 0 ? wide - out : out) * by, toY(view, y) - top * by, wide * by, high * by);
}

/** The rock in the water that carries the bridge at x cells, its flat top `y` cells high; and a standing stone on a bank for a bolt above the road. */
export function rockPicture(ctx, sheet, view, x, y) {
    const by = (toY(view, WATER) - toY(view, y)) / (1.75 * CELL), wide = ROCK.wide * (view.cell / CELL);
    ctx.drawImage(sheet, ROCK.x, ROCK.y, ROCK.wide, ROCK.high, toX(view, x) - wide / 2, toY(view, y) - ROCK.top * by, wide, ROCK.high * by);
}
export function stonePicture(ctx, sheet, view, middle, y) {
    const top = toY(view, y), high = toY(view, 0) + 3 - top, wide = STONE.wide * (view.cell / CELL);
    ctx.drawImage(sheet, STONE.x, STONE.y, STONE.wide, STONE.high, middle - wide / 2, top, wide, high);
}

/** The low land behind the water, its foot on the far shore. */
export function farPicture(ctx, sheet, view) {
    const by = (view.cell / CELL) * nearOf(GORGE) * FAR.larger, shore = horizonOf(view) + (toY(view, WATER) - horizonOf(view)) * nearOf(GORGE), wide = FAR.wide * by, [from, high] = ROW.far;
    ctx.drawImage(sheet, 0, from, FAR.wide, high, view.width / 2 - wide / 2, shore - FAR.line * by, wide, high * by);
}

/** Strokes of water over its colours, smaller towards the far shore. left, right: px where the picture ends. */
export function strokes(ctx, view, left, right, ready) {
    const sea = picture('builder/water', ready);
    if (!sea) return;
    const { cell, width } = view, level = horizonOf(view), low = toY(view, WATER) - level, bottom = view.height;
    const ratio = ctx.getTransform().a, canvas = document.createElement('canvas'), into = canvas.getContext('2d'), top = level + low * nearOf(GORGE), backAt = (y) => (EYE.far * low) / (y - level) - EYE.far;
    canvas.width = Math.ceil((right - left) * ratio);
    canvas.height = Math.ceil((bottom - top) * ratio);
    into.setTransform(ratio, 0, 0, ratio, -left * ratio, -top * ratio);
    const least = EYE.far / SEA.largest - EYE.far; // nearer than that the strokes keep their size
    for (let y = top, all = 0; y < bottom; y += SEA.strip) { // the eye looks along the water: the farther a strip lies, the more lines of the strokes it takes
        const back = Math.max(least, backAt(y)), next = Math.max(top, Math.min(y, level + low * SEA.largest)), deep = (backAt(next) - backAt(next + SEA.strip)) * SEA.lines;
        const from = Math.min(all % SEA.high, SEA.high - deep), wide = SEA.wide * (cell / CELL) * nearOf(back);
        all += deep;
        for (let x = width / 2 - Math.ceil((width / 2 - left) / wide) * wide; x < right; x += wide) into.drawImage(sea, 0, from, SEA.wide, deep, x, y, wide + 0.5, SEA.strip + 0.5);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'hard-light';
    ctx.drawImage(canvas, left, top, canvas.width / ratio, canvas.height / ratio);
    ctx.restore();
}

/** The shore at the lower edge, its upper rim at y, down to `low` where that is not too far. It goes over into what lies under it. */
export function nearPicture(ctx, sheet, left, right, y, low) {
    const by = Math.max(NEAR.least, (right - left) / WIDE, Math.min(NEAR.most, (low - y) / NEAR.deep)), [from, high] = ROW.near;
    ctx.drawImage(sheet, 0, from, WIDE, high, (left + right - WIDE * by) / 2, y - NEAR.edge * by, WIDE * by, high * by);
}
