// The still parts of the picture, painted once into canvases of their own: the far land, the two banks with their
// rocks and pillars, and the shore in front the pile lies on. Far things are soft and have no outline, near ones do.
import { grain, picture } from './art.js';
import { paintBrook } from './brook.js';
import { WATER } from './crossing.js';
import { hash } from '../hash.js';
import { lineTone } from '../line-tone.js';
import { ledgePicture, nearPicture, rockPicture, stonePicture } from './painted.js';
import { landscapeOf, paintBanks, paintLand } from './landscape.js';
import { toX, toY } from './view.js';
import { EYE, GORGE, behindPx, flatAt, horizonOf, nearOf } from './eye.js';

const TAU = Math.PI * 2;
export const MARGIN = 48; // px painted beyond both sides, for the camera to move
export const LOWER = 0.42; // share of the room of the pile the picture sinks into while the pile is away
const headOf = (view) => LOWER * (view.height - view.panel.top) + 20; // px the land is painted beyond the upper edge, for that
const MEADOW = { up: 1.2, back: 2.5 }; // the low land behind the water: cells above the water, and behind its far shore
const FOOT = 2; // px a wall stands in the water: the waves run before it
const SWELL = { cells: 0.9, most: 30 }; // the shore in front is no straight edge: how much higher it lies at its ends, in cells and px at most
const GLEAM = '#eef6f4'; // the sky on the water
const WATER_SEEN = 1 / 3; // cells of water that stay in sight between the banks' feet and the near shore
const AHEAD = 1.5; // cells of a bank's side that are drawn before the bridge too: its rim leans, nothing stays bare
const SLICES = 30; // a bank's side is drawn in so many slices
const DARK = 0.22, MIRROR = 0.5; // cells: the darker strip under a side's foot, and how far the mirror image of a wall reaches

function sheet(view, ratio, head = 0) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round((view.width + 2 * MARGIN) * ratio);
    const above = Math.round(head * ratio);
    canvas.height = Math.round(view.height * ratio) + above;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, MARGIN * ratio, above);
    return { canvas, ctx };
}

function shade(ctx, top, bottom, colours) {
    const fill = ctx.createLinearGradient(0, top, 0, bottom);
    colours.forEach((colour, index) => fill.addColorStop(index / (colours.length - 1), colour));
    return fill;
}

// A soft blob: colour in the middle, nothing at the rim.
function glow(ctx, x, y, rx, ry, colour, strength) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    fill.addColorStop(0, `rgb(${colour} / ${strength})`);
    fill.addColorStop(0.55, `rgb(${colour} / ${strength * 0.6})`);
    fill.addColorStop(1, `rgb(${colour} / 0)`);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, TAU);
    ctx.fill();
    ctx.restore();
}

// A cloud: a heap of puffs, light above and in the colour of the haze below, soft at the rim.
function cloud(ctx, x, y, size) {
    const puff = (dx, dy, r, colour, strength) => {
        const px = x + dx * size, py = y + dy * size, radius = r * size, fill = ctx.createRadialGradient(px, py, radius * 0.45, px, py, radius);
        fill.addColorStop(0, `rgb(${colour} / ${strength})`);
        fill.addColorStop(0.6, `rgb(${colour} / ${strength * 0.8})`);
        fill.addColorStop(1, `rgb(${colour} / 0)`);
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, TAU);
        ctx.fill();
    };
    for (const [dx, dy, r] of [[-1.5, 0.35, 0.75], [-0.6, 0.4, 0.95], [0.5, 0.42, 1], [1.5, 0.4, 0.7]]) puff(dx, dy, r, '205 218 226', 0.75);
    for (const [dx, dy, r] of [[-1.5, 0.1, 0.7], [-0.75, -0.25, 1], [0.25, -0.5, 1.15], [1.05, -0.05, 0.85], [1.7, 0.2, 0.5]]) puff(dx, dy, r, '255 253 246', 0.95);
}

function hill(ctx, view, base, height, seed, colours) {
    ctx.beginPath();
    ctx.moveTo(-MARGIN, view.height);
    for (let x = -MARGIN; x <= view.width + MARGIN; x += 6) {
        const u = x / 150 + seed * 7.3;
        ctx.lineTo(x, base - height * (0.5 + 0.3 * Math.sin(u) + 0.2 * Math.sin(u * 2.3 + seed)));
    }
    ctx.lineTo(view.width + MARGIN, view.height);
    ctx.fillStyle = shade(ctx, base - height, base + height * 0.9, colours);
    ctx.fill();
}

// A plant, a rock or a tree on its foot. name: a picture of public/art/sprites/, or one with its folder. size: px of its longer side.
function plant(ctx, name, x, foot, size, ready, look) {
    const image = picture(name.includes('/') ? name : `sprites/${name}`, ready);
    if (!image) return;
    const by = size / Math.max(image.naturalWidth, image.naturalHeight), wide = image.naturalWidth * by, high = image.naturalHeight * by;
    ctx.save();
    if (look) ctx.filter = look;
    ctx.drawImage(image, x - wide / 2, foot - high * 0.97, wide, high);
    ctx.restore();
}

// Sun, clouds and hills by code alone, for as long as the painting is not there.
function drawnLand(ctx, view, theme, deck, ready) {
    const { width, cell } = view;
    glow(ctx, width * 0.7, deck - cell * 2.4, 170, 150, '255 246 214', 0.85);
    cloud(ctx, width * 0.2, deck - cell * 5.6, 30);
    cloud(ctx, width * 0.82, deck - cell * 7.1, 24);
    cloud(ctx, width * 0.55, deck - cell * 4.2, 17);
    const mist = theme.sky[2];
    hill(ctx, view, deck - cell * 0.9, cell * 2.6, 1, [theme.hills[0], mist]);
    hill(ctx, view, deck - cell * 0.1, cell * 1.9, 2, [theme.hills[1], theme.hills[0]]);
    for (let i = 0; i < 9; i++) plant(ctx, theme.trees[i % 3], width * (0.02 + 0.12 * i + 0.05 * hash(i + 30)), deck + cell * (0.55 + 0.3 * hash(i + 2)), cell * (1.5 + 0.7 * hash(i + 60)), ready, 'saturate(0.7) brightness(1.12) opacity(0.8) blur(0.6px)');
    hill(ctx, view, deck + cell * 1.3, cell * 1.3, 3, [theme.hills[2], theme.hills[1]]);
}

/** Sky, hills, the slope behind the water and the water itself. */
export function paintFar(view, theme, ratio, ready) {
    const head = headOf(view), { canvas, ctx } = sheet(view, ratio, head), painted = landscapeOf(theme, ready);
    if (painted) {
        const line = toY(view, WATER) + view.cell;
        ctx.fillStyle = shade(ctx, line, line + view.cell * 3, [theme.river, theme.water[1]]); // before the painted river: its own colour, paler towards the shore in front
        ctx.fillRect(-MARGIN, 0, view.width + 2 * MARGIN, view.height);
        paintBrook(ctx, [theme.water[0], theme.water[2], GLEAM], -MARGIN, view.width + MARGIN, line, view.height, (y) => flatAt(view, y));
        paintLand(ctx, painted, theme, view, -MARGIN, view.width + MARGIN, -head);
        return canvas;
    }
    // the far shore of the water, and the low meadow behind it, as the eye sees them (eye.js)
    const { width, height, cell } = view, deck = toY(view, 0), level = horizonOf(view), shore = behindPx(view, 0, toY(view, WATER), GORGE)[1], wide = width + 2 * MARGIN;
    const meadow = (EYE.up - (WATER + MEADOW.up)) * nearOf(GORGE + MEADOW.back), small = nearOf(GORGE);
    ctx.fillStyle = shade(ctx, 0, deck + cell, theme.sky);
    ctx.fillRect(-MARGIN, -head, wide, height + head);
    drawnLand(ctx, view, theme, deck, ready);

    // the slope on the far side of the water, with bushes at its foot
    ctx.beginPath();
    ctx.moveTo(-MARGIN, height);
    for (let x = -MARGIN; x <= width + MARGIN; x += 8) ctx.lineTo(x, level + cell * (meadow - 0.2 * Math.sin(x / 47) - 0.11 * Math.sin(x / 19)));
    ctx.lineTo(width + MARGIN, height);
    ctx.fillStyle = shade(ctx, level + cell * meadow, shore, [theme.grass[0], theme.grass[1]]);
    ctx.fill();
    grain(ctx, theme.ground, 210, ready);
    for (let i = 0; i < 26; i++) glow(ctx, width * hash(i + 100) * 1.1 - 10, shore - (shore - level - cell * meadow) * (0.15 + 0.7 * hash(i + 140)), 22 + 20 * hash(i), 5, i % 2 ? '255 255 224' : theme.shadow, 0.2);
    for (let i = 0; i < 7; i++) plant(ctx, theme.far[i % 3], width * (0.1 + 0.14 * i + 0.04 * hash(i + 7)), shore + 3, cell * small * (1 + 0.5 * hash(i + 21)), ready, 'saturate(0.8) brightness(1.08) opacity(0.92) blur(0.4px)');

    ctx.fillStyle = shade(ctx, shore, Math.max(height, toY(view, WATER - 3)), [theme.water[0], theme.water[1], theme.water[1], theme.water[2]]);
    ctx.beginPath();
    ctx.rect(-MARGIN, shore, wide, height - shore);
    ctx.fill();
    grain(ctx, theme.sea, 260, ready);
    for (let i = 0; i < 40; i++) { // the slope and the sky mirrored in the water, as short level strokes
        const y = shore + 3 + (i % 10) * cell * 0.3;
        ctx.fillStyle = i % 3 ? 'rgb(255 255 255 / 0.13)' : 'rgb(40 90 80 / 0.12)';
        ctx.beginPath();
        ctx.ellipse(width * hash(i + 200) * 1.2 - 20, y, 14 + 26 * hash(i + 230), 1.6, 0, 0, TAU);
        ctx.fill();
    }
    return canvas;
}

// Rock with light and dark faces inside an outline; `points` in px, clockwise.
function rock(ctx, points, theme, seed, ready) {
    const top = Math.min(...points.map(([, y]) => y)), bottom = Math.max(...points.map(([, y]) => y));
    const left = Math.min(...points.map(([x]) => x)), right = Math.max(...points.map(([x]) => x));
    ctx.save();
    ctx.beginPath();
    points.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fillStyle = shade(ctx, top, bottom, theme.rock);
    ctx.fill();
    const painted = picture('base-rock', ready);
    grain(ctx, 'base-rock', 190, ready, 'overlay');
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = lineTone(theme.rock[2], 0.35);
    ctx.stroke();
    ctx.clip();
    for (let i = 0; !painted && i < 26; i++) { // brush marks, where the painted stones are missing: tilted faces of light and shadow
        const x = left + (right - left) * hash(seed + i), y = top + (bottom - top) * hash(seed + i + 50), size = 8 + 16 * hash(seed + i + 80);
        ctx.fillStyle = i % 2 ? 'rgb(255 250 230 / 0.16)' : 'rgb(40 28 24 / 0.13)';
        ctx.beginPath();
        ctx.moveTo(x - size, y);
        ctx.lineTo(x - size * 0.2, y - size * 0.6);
        ctx.lineTo(x + size, y - size * 0.15);
        ctx.lineTo(x + size * 0.3, y + size * 0.7);
        ctx.fill();
    }
    ctx.restore();
}

function turf(ctx, from, to, y, theme, seed, ready) {
    ctx.beginPath();
    ctx.moveTo(from, y - 3);
    ctx.lineTo(to, y - 3);
    for (let x = to, i = 0; x > from; i++) {
        const wide = 7 + 12 * hash(seed + i * 3), next = Math.max(from, x - wide);
        ctx.quadraticCurveTo((x + next) / 2, y + 6 + wide * (0.5 + 0.5 * hash(seed + i)), next, y + 5);
        x = next;
    }
    ctx.closePath();
    ctx.fillStyle = shade(ctx, y - 4, y + 16, [theme.grass[0], theme.grass[1], theme.grass[2]]);
    ctx.fill();
    grain(ctx, theme.ground, 210, ready);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = lineTone(theme.grass[2]);
    ctx.stroke();
    ctx.strokeStyle = theme.grass[2];
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = from + 4, i = 0; x < to - 2; x += 7, i++) { ctx.moveTo(x, y - 2); ctx.lineTo(x + 3 * (hash(seed + i + 7) - 0.5), y - 5 - 4 * hash(seed + i)); }
    ctx.stroke();
}

// The rim of a bank's wall at the gap, from the turf down into the water, px. side: -1 the left bank, 1 the right one; the wall leans a little under the turf.
function rimOf(view, side, ledge) {
    const { cell } = view, edge = toX(view, side < 0 ? 0 : view.gap), y = (cells) => toY(view, cells), into = (cells) => edge - side * cells * cell;
    const rim = [[edge, y(0)], [into(-0.05), y(-0.9)], [into(-0.3), y(-1.6)], [into(-0.12), y(-2.4)]];
    if (ledge) rim.push([into(-0.15), y(-2.72)], [into(0.42), y(-2.78)], [into(0.46), y(-3.2)], [into(-0.1), y(-3.5)]);
    else rim.push([into(-0.36), y(-3.2)]);
    rim.push([into(-0.3), y(-3.9)], [into(-0.17), y(WATER) + FOOT]);
    return rim;
}

// A wall of the bank's stones seen straight on, as wide as the gorge is deep: the side of a bank is drawn out of it.
function wallOf(view, theme, ratio, seed, ready) {
    const wide = (GORGE + AHEAD) * view.cell, high = toY(view, WATER) + FOOT - toY(view, 0), flat = document.createElement('canvas'), ctx = flat.getContext('2d');
    flat.width = Math.ceil(wide * ratio);
    flat.height = Math.ceil(high * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    rock(ctx, [[-20, -20], [wide + 20, -20], [wide + 20, high + 20], [-20, high + 20]], theme, seed, ready);
    return flat;
}

// Grass or snow that hangs over an edge which runs away from the eye: smaller towards the back.
function turfAway(ctx, [ax, ay], [bx, by], small, theme) {
    const long = Math.hypot(bx - ax, by - ay), at = (t) => [ax + (bx - ax) * t, ay + (by - ay) * t];
    ctx.beginPath();
    ctx.moveTo(ax, ay - 2);
    ctx.lineTo(bx, by - 2 * small);
    for (let t = 1, i = 0; t > 0; i++) {
        const size = 1 + (small - 1) * t, next = Math.max(0, t - ((7 + 9 * hash(i + 17)) * size) / long), [mx, my] = at((t + next) / 2), [nx, ny] = at(next);
        ctx.quadraticCurveTo(mx, my + (5 + 6 * hash(i + 3)) * size, nx, ny + 3 * size);
        t = next;
    }
    ctx.closePath();
    ctx.fillStyle = theme.grass[0];
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = lineTone(theme.grass[2]);
    ctx.stroke();
}

// A broken pale line where rock meets water: foam, or a rim of ice where floes swim.
function foam(ctx, [ax, ay], [bx, by], theme, small = 1) {
    const icy = theme.floats === 'floe';
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = icy ? 'rgb(246 252 255 / 0.95)' : 'rgb(255 255 255 / 0.7)';
    ctx.lineWidth = (icy ? 3.4 : 2) * (0.5 + 0.5 * small);
    ctx.setLineDash(icy ? [19, 5, 9, 4, 27, 6] : [9, 6, 3, 8, 14, 7]);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.restore();
}

// What lies behind the wall of a bank: the side that faces the gap, the same stones drawn together towards the far shore, dark near the eye and paler
// with the haze of the distance; the ground on top of the bank, with its grass or snow hanging over that side; its foot in the water.
function bankBehind(ctx, view, theme, side, ledge, ready) {
    const { cell } = view, rim = rimOf(view, side, ledge), [edge, top] = rim[0], out = side < 0 ? -MARGIN - 4 : view.width + MARGIN + 4;
    // at the far shore the side ends in a straight edge: the ledges of the rim belong to the wall at the bridge
    const far = [rim[0], [rim[0][0], rim.at(-1)[1]]].map(([px, py]) => behindPx(view, px, py, GORGE)), inner = [...rim, ...[...far].reverse()];
    const ratio = ctx.getTransform().a, flat = wallOf(view, theme, ratio, side < 0 ? 23 : 61, ready), level = horizonOf(view), middle = view.width / 2;
    const across = (back) => middle + (edge - middle) * nearOf(back), high = flat.height / ratio;
    ctx.save();
    ctx.beginPath();
    inner.forEach(([px, py]) => ctx.lineTo(px, py));
    ctx.clip();
    for (let i = 0; i < SLICES; i++) { // slice by slice: each as much smaller as it lies behind the bridge
        const from = -AHEAD + (i * (GORGE + AHEAD)) / SLICES, to = from + (GORGE + AHEAD) / SLICES, near = nearOf((from + to) / 2), a = across(from), b = across(to);
        ctx.drawImage(flat, (from + AHEAD) * cell * ratio, 0, (to - from) * cell * ratio, flat.height, Math.min(a, b) - 0.5, level + (top - level) * near, Math.abs(b - a) + 1, high * near);
    }
    const haze = ctx.createLinearGradient(across(0), 0, across(GORGE), 0);
    haze.addColorStop(0, 'rgb(26 30 48 / 0.55)');
    haze.addColorStop(0.55, 'rgb(60 72 96 / 0.38)');
    haze.addColorStop(1, `${theme.sky[2]}73`);
    ctx.fillStyle = haze;
    ctx.fillRect(-MARGIN, 0, view.width + 2 * MARGIN, view.height);
    ctx.restore();
    ctx.beginPath();
    inner.forEach(([px, py]) => ctx.lineTo(px, py));
    ctx.closePath();
    ctx.lineWidth = 1.4;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = lineTone(theme.rock[2], 0.35);
    ctx.stroke();
    // its foot in the water: a darker strip under it, and the foam along it
    const foot = rim.at(-1), back = far.at(-1), small = nearOf(GORGE);
    ctx.beginPath();
    for (const [px, py] of [foot, back, [back[0], back[1] + cell * DARK * small], [foot[0], foot[1] + cell * DARK]]) ctx.lineTo(px, py);
    ctx.fillStyle = 'rgb(22 44 68 / 0.3)';
    ctx.fill();
    foam(ctx, foot, back, theme, small);
    // the ground on top, paler towards the back, and what grows on it hangs over the side
    const [backX, backY] = far[0];
    ctx.beginPath();
    for (const [px, py] of [[out, top], [edge, top], [backX, backY], [out, backY]]) ctx.lineTo(px, py);
    ctx.fillStyle = shade(ctx, backY, top, [`${theme.grass[0]}00`, theme.grass[0], theme.grass[1]]); // its far edge goes over into the land behind
    ctx.fill();
    turfAway(ctx, [edge, top], [backX, backY], small, theme);
}

// The wall of a bank that faces the eye, with its turf: it stands in the water.
function bankFront(ctx, view, theme, side, ledge, ready) {
    const rim = rimOf(view, side, ledge), [edge, top] = rim[0], foot = rim.at(-1), out = side < 0 ? -MARGIN - 4 : view.width + MARGIN + 4;
    rock(ctx, [[out, top], ...rim, [out, foot[1]]], theme, side < 0 ? 11 : 47, ready);
    turf(ctx, Math.min(out, edge), Math.max(out, edge) + (side < 0 ? 2 : -2), top, theme, side + 3, ready);
}

// Under the line where the walls end in the water: their dim mirror image, darker and gone within half a cell, and the foam along the line.
function mirrored(ctx, canvas, view, theme, rims) {
    const { a: ratio, f: above } = ctx.getTransform(), line = rims[0].at(-1)[1], high = Math.round(view.cell * MIRROR * ratio), at = Math.round(line * ratio + above);
    const strip = document.createElement('canvas'), into = strip.getContext('2d');
    strip.width = canvas.width;
    strip.height = high;
    into.setTransform(1, 0, 0, -1, 0, high);
    into.drawImage(canvas, 0, at - high, canvas.width, high, 0, 0, canvas.width, high);
    into.setTransform(1, 0, 0, 1, 0, 0);
    into.globalCompositeOperation = 'source-atop';
    into.fillStyle = 'rgb(22 44 68 / 0.5)';
    into.fillRect(0, 0, strip.width, high);
    into.globalCompositeOperation = 'destination-in';
    const fade = into.createLinearGradient(0, 0, 0, high);
    fade.addColorStop(0, 'rgb(0 0 0 / 0.7)');
    fade.addColorStop(1, 'rgb(0 0 0 / 0)');
    into.fillStyle = fade;
    into.fillRect(0, 0, strip.width, high);
    const [left, right] = rims.map((rim) => rim.at(-1)[0]);
    ctx.save();
    ctx.beginPath(); // only the walls are mirrored, not what stands in the gap
    ctx.rect(-MARGIN, line, left + MARGIN, view.cell);
    ctx.rect(right, line, view.width + MARGIN - right, view.cell);
    ctx.clip();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(strip, 0, at);
    ctx.restore();
    foam(ctx, [-MARGIN, line], [left, line], theme);
    foam(ctx, [right, line], [view.width + MARGIN, line], theme);
}

// A pillar of stone blocks for a firm point above the deck.
function pillar(ctx, view, theme, x, y, ready) {
    const { cell } = view, half = cell * 0.36, blocks = 5, foot = toY(view, 0) + 2, head = toY(view, y + 0.42), high = (foot - head) / blocks, middle = toX(view, x) + (x > 0 ? 1 : -1) * half * 0.55;
    for (let i = 0; i < blocks; i++) {
        const wide = half + (i === blocks - 1 ? 3 : 1.5 * hash(i + x)), top = foot - (i + 1) * high;
        ctx.fillStyle = shade(ctx, top, top + high, [theme.rock[0], theme.rock[1]]);
        ctx.strokeStyle = lineTone(theme.rock[2], 0.35);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(middle - wide, top, wide * 2, high, 5);
        ctx.fill();
        grain(ctx, 'base-rock', 190, ready, 'overlay');
        ctx.stroke();
        ctx.fillStyle = 'rgb(255 250 230 / 0.25)';
        ctx.fillRect(middle - wide + 4, top + 3, wide * 0.9, 2);
    }
}

function boulder(ctx, view, theme, x, y, ready) {
    const { cell } = view, image = picture('sprites/rock', ready), top = toY(view, y + 0.45), size = cell * 3.1;
    if (image) return ctx.drawImage(image, toX(view, x) - size / 2, top - size * 0.08, size, size);
    const at = (dx, dy) => [toX(view, x + dx), toY(view, y + dy)];
    rock(ctx, [at(-0.5, 0.4), at(0.5, 0.42), at(1.1, -0.4), at(1.4, -1.9), at(-1.4, -1.9), at(-1.1, -0.5)], theme, x * 3, ready);
}

/** The two banks with trees, pillars and rocks; clear everywhere else. */
export function paintNear(view, theme, level, ratio, ready) {
    const { canvas, ctx } = sheet(view, ratio, headOf(view));
    const { cell, width } = view, firm = level.firm ?? [], ledge = (x) => firm.some(([fx, fy]) => fx === x && fy < 0);
    const sides = [[-1, ledge(0)], [1, ledge(view.gap)]], painted = landscapeOf(theme, ready), land = painted?.sheet;
    if (painted) paintBanks(ctx, painted, theme, view, -MARGIN, width + MARGIN, ready);
    else for (const [side, ledged] of sides) bankBehind(ctx, view, theme, side, ledged, ready);
    plant(ctx, theme.plants[1], toX(view, view.gap + 0.95), toY(view, 0) + 4, cell * 1.1, ready);
    for (const [x, y] of firm) if (x > 0 && x < view.gap) (land ? rockPicture(ctx, land, view, x, y + 0.45) : boulder(ctx, view, theme, x, y, ready)); // the rocks in the water stand before the sides of the gorge
    if (land) for (const [side, ledged] of sides) { if (ledged) ledgePicture(ctx, land, view, side, -3); }
    else {
        for (const [side, ledged] of sides) bankFront(ctx, view, theme, side, ledged, ready);
        mirrored(ctx, canvas, view, theme, sides.map(([side, ledged]) => rimOf(view, side, ledged)));
    }
    for (const [x, y] of firm) {
        if (y > 0 && !land) pillar(ctx, view, theme, x, y, ready);
        else if (y > 0) stonePicture(ctx, land, view, toX(view, x) + (x > 0 ? 1 : -1) * cell * 0.2, y + 0.42);
    }
    plant(ctx, theme.plants[2], width + 6, toY(view, 0) + 5, cell * 0.9, ready);
    return canvas;
}

// The shore as a hollow in uneven ground: strip by strip drawn a little higher, its lower end stays at the window's edge.
function swelling(flat, view, ratio, top) {
    const { canvas, ctx } = sheet(view, ratio), { width, height, cell } = view, most = Math.min(SWELL.most, cell * SWELL.cells), wide = 2, room = height - top;
    for (let x = -MARGIN; x < width + MARGIN; x += wide) {
        const out = Math.abs((2 * x) / width - 1), rise = most * (0.62 * out * out + 0.16 * Math.sin((x / width) * 11 + 1) + 0.09 * Math.sin((x / width) * 29) + 0.12), more = (room + rise) / room;
        ctx.drawImage(flat, (x + MARGIN) * ratio, 0, (wide + 0.6) * ratio, flat.height, x, height - height * more, wide + 0.6, height * more);
    }
    return canvas;
}

/** Where the upper edge of the shore in front lies: under the pile's board; in a low window so far down that a strip of water stays in sight before the banks. */
export const shoreTop = (view) => Math.max(view.panel.top - 16, Math.min(toY(view, WATER) + view.cell * WATER_SEEN + 8, view.panel.pile - 10));

/** The shore at the lower edge, where the planks lie ready. */
export function paintShore(view, theme, ratio, ready) {
    const { canvas, ctx } = sheet(view, ratio);
    const { width, height } = view, top = shoreTop(view);
    if (!theme.bare) {
        plant(ctx, 'reeds', 14, top + 16, 58, ready);
        plant(ctx, 'reeds', width - 20, top + 14, 50, ready);
    }
    const land = landscapeOf(theme, ready)?.sheet, rim = land ? top + 16 : top; // under a painted shore only its lower part shows
    ctx.beginPath();
    ctx.moveTo(-MARGIN, height + 4);
    for (let x = -MARGIN; x <= width + MARGIN; x += 8) ctx.lineTo(x, rim + 5 * Math.sin(x / 41) + 3 * Math.sin(x / 13));
    ctx.lineTo(width + MARGIN, height + 4);
    ctx.fillStyle = shade(ctx, top - 6, height, (land && theme.shore) || theme.grass);
    ctx.fill();
    grain(ctx, theme.ground, 210, ready);
    if (land && theme.shore) { // the strokes of the ground bring its own green along: back to the colour of the painted shore above it
        ctx.save();
        ctx.globalCompositeOperation = 'color';
        ctx.globalAlpha = 0.7;
        ctx.fill();
        ctx.restore();
    }
    if (!land) {
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = lineTone(theme.grass[2]);
        ctx.stroke();
    }
    for (let i = 0; i < 34; i++) glow(ctx, width * hash(i + 300), rim + 14 + (height - rim) * hash(i + 340), 16 + 22 * hash(i), 6, i % 2 ? '255 255 220' : theme.shadow, 0.2);
    if (land) nearPicture(ctx, land, -MARGIN, width + MARGIN, top - 2, height);
    if (!theme.bare) plant(ctx, 'flowers', width - 12, height + 2, 44, ready);
    plant(ctx, theme.plants[0], 6, height + 6, 40, ready);
    return swelling(canvas, view, ratio, top);
}
