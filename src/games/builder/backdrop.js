// The still parts of the picture, painted once into canvases of their own: the far land, the two banks with their
// rocks and pillars, and the shore in front the pile lies on. Far things are soft and have no outline, near ones do.
import { farLand, grain, picture } from './art.js';
import { WATER } from './crossing.js';
import { lineTone } from '../line-tone.js';
import { paintingFor } from '../place.js';
import { COLOUR } from './themes.js';
import { toX, toY } from './view.js';
import { EYE, GORGE, behindPx, horizonOf, nearOf } from './eye.js';

const TAU = Math.PI * 2;
export const MARGIN = 48; // px painted beyond both sides, for the camera to move
const MEADOW = { up: 1.2, back: 2.5 }; // the low land behind the water: cells above the water, and behind its far shore
const FOOT = 4; // px a wall stands in the water: the waves run before it
const hash = (i) => { const t = Math.sin(i * 127.1 + 311.7) * 43758.5453; return t - Math.floor(t); };

function sheet(view, ratio) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round((view.width + 2 * MARGIN) * ratio);
    canvas.height = Math.round(view.height * ratio);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, MARGIN * ratio, 0);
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
    const { canvas, ctx } = sheet(view, ratio);
    // the far shore of the water, and the low meadow behind it, as the eye sees them (eye.js)
    const { width, height, cell } = view, deck = toY(view, 0), level = horizonOf(view), shore = behindPx(view, 0, toY(view, WATER), GORGE)[1], wide = width + 2 * MARGIN;
    const meadow = (EYE.up - (WATER + MEADOW.up)) * nearOf(GORGE + MEADOW.back), small = nearOf(GORGE);
    ctx.fillStyle = shade(ctx, 0, deck + cell, theme.sky);
    ctx.fillRect(-MARGIN, 0, wide, height);
    const { art, horizon, across } = theme.land, land = paintingFor(art, window.innerWidth, window.innerHeight).art;
    if (farLand(ctx, { art: land, horizon: land === art ? horizon : across }, { left: -MARGIN, wide, y: level }, ready)) {
        ctx.save(); // the painting gets as calm as the colours of the theme
        ctx.globalCompositeOperation = 'saturation';
        ctx.fillStyle = `rgb(128 128 128 / ${1 - COLOUR})`;
        ctx.fillRect(-MARGIN, 0, wide, height);
        ctx.restore();
        ctx.fillStyle = shade(ctx, 0, 130, [theme.sky[0], `${theme.sky[0]}00`]); // dark enough for the title
        ctx.fillRect(-MARGIN, 0, wide, 130);
        ctx.fillStyle = shade(ctx, deck - cell * 3, deck + cell * 1.5, [`${theme.sky[2]}00`, `${theme.sky[2]}59`]); // haze: the bridge stands out before it
        ctx.fillRect(-MARGIN, deck - cell * 3, wide, height);
    } else drawnLand(ctx, view, theme, deck, ready);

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
    grain(ctx, 'base-rock', 190, ready, 'overlay');
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = lineTone(theme.rock[2], 0.35);
    ctx.stroke();
    ctx.clip();
    for (let i = 0; i < 26; i++) { // brush marks: tilted faces of light and shadow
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

// side: -1 the left bank, 1 the right one. Its edge is where the gap begins; the wall leans a little under the turf. The bank is a body: its wall
// stands in the water, the side that faces the gap runs back to the far shore, and so does the ground on top of it, which the eye sees as a sliver.
// front: the wall that faces the eye, with its turf; else what lies behind it.
function bank(ctx, view, theme, side, ledge, ready, front) {
    const { cell } = view, edge = toX(view, side < 0 ? 0 : view.gap), out = side < 0 ? -MARGIN - 4 : view.width + MARGIN + 4;
    const y = (cells) => toY(view, cells), into = (cells) => edge - side * cells * cell, foot = y(WATER) + FOOT;
    const rim = [[edge, y(0)], [into(-0.05), y(-0.9)], [into(-0.3), y(-1.6)], [into(-0.12), y(-2.4)]]; // the edge of the wall at the gap, from the turf down into the water
    if (ledge) rim.push([into(-0.15), y(-2.72)], [into(0.42), y(-2.78)], [into(0.46), y(-3.2)], [into(-0.1), y(-3.5)]);
    else rim.push([into(-0.36), y(-3.2)]);
    rim.push([into(-0.3), y(-3.9)], [into(-0.17), foot]);
    if (front) {
        rock(ctx, [[out, y(0)], ...rim, [out, foot]], theme, side < 0 ? 11 : 47, ready);
        turf(ctx, Math.min(out, edge), Math.max(out, edge) + (side < 0 ? 2 : -2), y(0), theme, side + 3, ready);
        return;
    }
    const far = rim.map(([px, py]) => behindPx(view, px, py, GORGE));
    const inner = [...rim, ...far.reverse()];
    rock(ctx, inner, theme, side < 0 ? 23 : 61, ready);
    ctx.beginPath(); // it lies in the shade of the gorge
    inner.forEach(([px, py]) => ctx.lineTo(px, py));
    ctx.fillStyle = shade(ctx, y(0), foot, ['rgb(30 34 52 / 0.2)', 'rgb(30 34 52 / 0.42)']);
    ctx.fill();
    const back = behindPx(view, edge, y(0), GORGE);
    ctx.beginPath(); // the ground on top
    for (const [px, py] of [[out, y(0)], [edge, y(0)], back, [out, back[1]]]) ctx.lineTo(px, py);
    ctx.fillStyle = theme.grass[1];
    ctx.fill();
    grain(ctx, theme.ground, 210, ready);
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
    const { canvas, ctx } = sheet(view, ratio);
    const { cell, width } = view, firm = level.firm ?? [], ledge = (x) => firm.some(([fx, fy]) => fx === x && fy < 0);
    plant(ctx, theme.trees[0], toX(view, -2), toY(view, 0) + 4, cell * 4.6, ready);
    plant(ctx, theme.trees[1], toX(view, view.gap + 1.9), toY(view, 0) + 4, cell * 4.2, ready);
    plant(ctx, theme.plants[1], toX(view, view.gap + 0.95), toY(view, 0) + 4, cell * 1.1, ready);
    for (const front of [false, true]) { // the rocks in the water stand before the sides of the gorge
        bank(ctx, view, theme, -1, ledge(0), ready, front);
        bank(ctx, view, theme, 1, ledge(view.gap), ready, front);
        if (!front) for (const [x, y] of firm) if (x > 0 && x < view.gap) boulder(ctx, view, theme, x, y, ready);
    }
    for (const [x, y] of firm) if (y > 0) pillar(ctx, view, theme, x, y, ready);
    plant(ctx, theme.plants[2], width + 6, toY(view, 0) + 5, cell * 0.9, ready);
    return canvas;
}

/** The shore at the lower edge, where the planks lie ready. */
export function paintShore(view, theme, ratio, ready) {
    const { canvas, ctx } = sheet(view, ratio);
    const { width, height, panel } = view, top = panel.top - 16;
    if (!theme.bare) {
        plant(ctx, 'reeds', 14, top + 16, 58, ready);
        plant(ctx, 'reeds', width - 20, top + 14, 50, ready);
    }
    ctx.beginPath();
    ctx.moveTo(-MARGIN, height + 4);
    for (let x = -MARGIN; x <= width + MARGIN; x += 8) ctx.lineTo(x, top + 5 * Math.sin(x / 41) + 3 * Math.sin(x / 13));
    ctx.lineTo(width + MARGIN, height + 4);
    ctx.fillStyle = shade(ctx, top - 6, height, [theme.grass[0], theme.grass[1], theme.grass[2]]);
    ctx.fill();
    grain(ctx, theme.ground, 210, ready);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = lineTone(theme.grass[2]);
    ctx.stroke();
    for (let i = 0; i < 34; i++) glow(ctx, width * hash(i + 300), top + 14 + (height - top) * hash(i + 340), 16 + 22 * hash(i), 6, i % 2 ? '255 255 220' : theme.shadow, 0.2);
    if (!theme.bare) plant(ctx, 'flowers', width - 12, height + 2, 44, ready);
    plant(ctx, theme.plants[0], 6, height + 6, 40, ready);
    return canvas;
}
