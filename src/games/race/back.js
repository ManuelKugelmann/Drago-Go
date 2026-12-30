// Draws a dragon from behind, gliding with spread wings, in the manner of the painted sheets: one dark outline, flat
// colours, soft light from the upper right. What a species looks like is data (src/data/dragonBacks.js).
// Meant to be drawn into a few pictures once (flier.js), not every frame.
import { hash } from '../hash.js';
import { DRAGON_BACKS, PLAIN_BACK } from '../../data/dragonBacks.js';
import { ELEMENTS } from '../../data/dragonElements.js';
import { TINTS } from '../../data/dragonGrowths.js';
import { FLOWING, MANE_COLOURS, MANE_TINTS } from '../../data/dragonManes.js';
import { CATEGORIES } from '../../data/dragons.js';
import { asPainted, paintingOf } from '../../dragons/kinds.js';

const TAU = Math.PI * 2;
/** The box the picture needs, in the units of this file; the middle of the body is at 0, 0. */
export const BACK_BOX = { left: -142, right: 142, top: -112, bottom: 92 };

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mixed = (a, b, share) => `rgb(${channels(a).map((v, i) => Math.round(v + (channels(b)[i] - v) * share)).join(' ')})`;
const transparent = (hex) => `rgb(${channels(hex).join(' ')} / 0)`;

const hexOf = (tone) => `#${tone.map((part) => Math.round(part * 255).toString(16).padStart(2, '0')).join('')}`;
/** One with a mane: in the colours of its family, or null */
function manedBack(dragon) {
    const { element, sortTint, crestOf } = asPainted(dragon).look ?? {}, skin = Object.hasOwn(MANE_COLOURS, element ?? '') && MANE_COLOURS[element];
    if (!skin) return null;
    const tint = sortTint ?? FLOWING[crestOf].tints[0], mane = hexOf(MANE_TINTS[tint] ?? TINTS[tint]);
    return { body: skin.body, wing: skin.wing, horn: skin.horns, spike: mane, hat: ['mane', mane], tail: ['fluff', mane] };
}

export function lookOf(dragon) {
    const look = manedBack(dragon) ?? (DRAGON_BACKS[dragon.species] ? { ...DRAGON_BACKS[dragon.species] } : { ...PLAIN_BACK, body: CATEGORIES[dragon.category]?.color ?? '#84ac5c' });
    const element = paintingOf(dragon.species) === dragon.species && ELEMENTS[dragon.look?.element]; // a kind made of an element keeps its own
    if (element) Object.assign(look, { body: element.body, wing: element.wing, horn: element.horns, bone: element.body });
    const line = mixed(look.body, '#1c0f1a', 0.82);
    return { horn: '#7a6250', ...look, line, bone: look.bone ?? look.body, shade: mixed(look.body, '#3a1f4a', 0.26), light: mixed(look.body, '#fffbe6', 0.42) };
}

function blob(ctx, points) { // a closed soft outline through the points
    const at = (i) => points[(i + points.length) % points.length];
    ctx.beginPath();
    ctx.moveTo((at(-1)[0] + at(0)[0]) / 2, (at(-1)[1] + at(0)[1]) / 2);
    points.forEach(([x, y], i) => ctx.quadraticCurveTo(x, y, (x + at(i + 1)[0]) / 2, (y + at(i + 1)[1]) / 2));
    ctx.closePath();
}

function paint(ctx, fill, line, width = 3.6) {
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = width;
    ctx.stroke();
}

// Shade at the lower left and light at the upper right of the shape that is the current path.
function volume(ctx, look, x, y, r) {
    ctx.save();
    ctx.clip();
    const shade = ctx.createRadialGradient(x + r * 0.35, y - r * 0.4, r * 0.55, x + r * 0.1, y - r * 0.1, r * 1.45);
    shade.addColorStop(0, 'rgb(0 0 0 / 0)');
    shade.addColorStop(1, look.shade);
    ctx.fillStyle = shade;
    ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    const light = ctx.createRadialGradient(x + r * 0.38, y - r * 0.45, 0, x + r * 0.38, y - r * 0.45, r * 0.75);
    light.addColorStop(0, look.light);
    light.addColorStop(1, 'rgb(255 255 255 / 0)');
    ctx.globalAlpha *= 0.75;
    ctx.fillStyle = light;
    ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    ctx.restore();
}

const dot = (ctx, x, y, rx, ry = rx, turn = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, turn, 0, TAU); };

function tuft(ctx, x, y, r, colour, line, bumps = 9, turn = 0) { // moss, fluff: a round thing with a ragged edge
    ctx.beginPath();
    for (let i = 0; i <= bumps; i++) {
        const a = turn + (i / bumps) * TAU, b = a - TAU / bumps / 2;
        if (i === 0) ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85);
        else ctx.quadraticCurveTo(x + Math.cos(b) * r * 1.32, y + Math.sin(b) * r * 1.15, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85);
    }
    paint(ctx, colour, line, 2.6);
}

function flower(ctx, x, y, r, colour, middle, line, petals = 5) {
    for (let i = 0; i < petals; i++) { const a = -Math.PI / 2 + (i / petals) * TAU; dot(ctx, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.46); paint(ctx, colour, line, 1.6); }
    dot(ctx, x, y, r * 0.34);
    paint(ctx, middle, line, 1.4);
}

function star(ctx, x, y, r, colour, rays = 4) {
    ctx.beginPath();
    for (let i = 0; i < rays * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / rays, d = i % 2 ? r * 0.3 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
    ctx.closePath();
    ctx.fillStyle = colour;
    ctx.fill();
}

// ---- wings ----
// side: 1 right, -1 left. flap: -1 (down) .. 1 (up).
function wing(ctx, look, side, flap) {
    const lift = 0.1 + flap * 0.3, tipLift = 0.05 + flap * 0.34; // the outer half follows a little further
    const swing = ([x, y], a, [ox, oy]) => { const c = Math.cos(-a), s = Math.sin(-a); return [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]; };
    const S = [12, -22], root = [18, 12];
    const inner = (p) => swing(p, lift, S);
    const W = inner([58, -46]);
    const outer = (p) => swing(inner(p), tipLift, W);
    const T = outer([134, -30]), F1 = outer([112, 8]), F2 = outer([82, 19]), F3 = inner([48, 22]);
    const at = ([x, y]) => [x * side, y];
    const scallop = (from, to, depth) => { const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2; ctx.quadraticCurveTo(...at([mx + (W[0] - mx) * depth, my + (W[1] - my) * depth]), ...at(to)); };
    ctx.beginPath();
    ctx.moveTo(...at(S));
    ctx.quadraticCurveTo(...at([(S[0] + W[0]) / 2 - 4, Math.min(S[1], W[1]) - 3]), ...at(W));
    ctx.quadraticCurveTo(...at([(W[0] + T[0]) / 2 + 6, (W[1] + T[1]) / 2 - 15]), ...at(T));
    scallop(T, F1, 0.3);
    scallop(F1, F2, 0.3);
    scallop(F2, F3, 0.32);
    scallop(F3, root, 0.3);
    ctx.closePath();
    const skin = ctx.createLinearGradient(0, W[1], side * 30, 26);
    skin.addColorStop(0, mixed(look.wing, '#4a1f3f', 0.26));
    skin.addColorStop(0.5, look.wing);
    skin.addColorStop(1, mixed(look.wing, '#fff6e0', 0.3));
    paint(ctx, skin, look.line);
    ctx.save(); // each field between the fingers darkens towards its upper bone
    ctx.clip();
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = look.line;
    for (const [a, b] of [[T, F1], [F1, F2], [F2, F3], [F3, root]]) {
        ctx.beginPath();
        ctx.moveTo(...at(W));
        ctx.lineTo(...at(a));
        ctx.quadraticCurveTo(...at([(W[0] + a[0] * 0.55 + b[0] * 0.45) / 2, (W[1] + a[1] * 0.55 + b[1] * 0.45) / 2]), ...at(W));
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(...at(W));
        ctx.lineTo(...at(a));
        ctx.lineTo(...at([a[0] + (b[0] - a[0]) * 0.26, a[1] + (b[1] - a[1]) * 0.26]));
        ctx.fill();
    }
    ctx.restore();
    const bones = (width, colour) => {
        ctx.strokeStyle = colour;
        for (const [to, share] of [[F3, 0.7], [F2, 0.75], [F1, 0.8]]) {
            ctx.lineWidth = width * share;
            ctx.beginPath();
            ctx.moveTo(...at(W));
            ctx.quadraticCurveTo(...at([(W[0] + to[0]) / 2 + 5, (W[1] + to[1]) / 2 - 3]), ...at(to));
            ctx.stroke();
        }
        ctx.lineWidth = width * 1.15;
        ctx.beginPath();
        ctx.moveTo(...at(W));
        ctx.quadraticCurveTo(...at([(W[0] + T[0]) / 2 + 6, (W[1] + T[1]) / 2 - 15]), ...at(T));
        ctx.stroke();
        ctx.lineWidth = width * 1.9;
        ctx.beginPath();
        ctx.moveTo(...at(S));
        ctx.quadraticCurveTo(...at([(S[0] + W[0]) / 2 - 4, Math.min(S[1], W[1]) - 3]), ...at(W));
        ctx.stroke();
    };
    bones(8.4, look.line);
    bones(3.6, look.bone);
    ctx.globalAlpha = 0.5;
    ctx.translate(0, -1.2);
    bones(1.2, mixed(look.bone === look.body ? look.body : look.bone, '#ffffff', 0.6));
    ctx.translate(0, 1.2);
    ctx.globalAlpha = 1;
    // the little claw at the bend
    ctx.beginPath();
    ctx.moveTo(...at([W[0] - 4, W[1] - 2]));
    ctx.quadraticCurveTo(...at([W[0] - 2, W[1] - 13]), ...at([W[0] + 5, W[1] - 13]));
    ctx.quadraticCurveTo(...at([W[0] + 3, W[1] - 6]), ...at([W[0] + 5, W[1]]));
    ctx.closePath();
    paint(ctx, mixed(look.horn, '#ffffff', 0.2), look.line, 2.4);
}

// ---- head ----
function horn(ctx, look, x, y, long, wide, lean, side) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lean * side);
    ctx.beginPath();
    ctx.moveTo(-wide, 4);
    ctx.quadraticCurveTo(-wide * 0.9, -long * 0.55, side * long * 0.16, -long);
    ctx.quadraticCurveTo(wide * 0.95, -long * 0.5, wide, 4);
    ctx.closePath();
    paint(ctx, look.horn, look.line, 3);
    ctx.clip();
    ctx.fillStyle = mixed(look.horn, '#ffffff', 0.45);
    ctx.globalAlpha = 0.7;
    ctx.fillRect(wide * 0.15, -long, wide * 0.4, long * 1.2);
    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = look.line;
    ctx.lineWidth = 1.5;
    for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-wide, -long * 0.22 * k + 4); ctx.quadraticCurveTo(0, -long * 0.22 * k + 8, wide, -long * 0.22 * k + 3); ctx.stroke(); }
    ctx.restore();
}

function ear(ctx, look, x, y, side) {
    ctx.beginPath();
    ctx.moveTo(x, y + 7);
    ctx.quadraticCurveTo(x + side * 14, y - 17, x + side * 33, y - 15);
    ctx.quadraticCurveTo(x + side * 25, y + 8, x + side * 3, y + 13);
    ctx.closePath();
    paint(ctx, look.body, look.line, 3.2);
    ctx.beginPath();
    ctx.moveTo(x + side * 8, y + 5);
    ctx.quadraticCurveTo(x + side * 16, y - 9, x + side * 28, y - 11);
    ctx.quadraticCurveTo(x + side * 21, y + 5, x + side * 8, y + 5);
    ctx.fillStyle = look.ears;
    ctx.fill();
}

// turn -1..1: how far the head looks into the curve; then its cheek, snout and one eye come into sight.
function head(ctx, look, turn) {
    const x = turn * 13, y = -58, far = Math.abs(turn), side = Math.sign(turn) || 1;
    if (far > 0.25) { // the snout, seen past the cheek
        const reach = 15 * far;
        blob(ctx, [[x + side * 14, y - 7], [x + side * (24 + reach * 0.7), y - 6], [x + side * (31 + reach), y + 2], [x + side * (28 + reach), y + 11], [x + side * 18, y + 15], [x + side * 6, y + 10]]);
        paint(ctx, look.body, look.line, 3.2);
        dot(ctx, x + side * (26 + reach), y + 0.5, 1.5);
        ctx.fillStyle = look.line;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + side * (27 + reach), y + 8);
        ctx.quadraticCurveTo(x + side * 27, y + 13, x + side * 21, y + 8);
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    const horns = look.horns ?? 'curved';
    for (const s of [-1, 1]) {
        if (look.ears) ear(ctx, look, x + s * 20 - turn * 3, y - 6, s);
        if (horns === 'spiky') { horn(ctx, look, x + s * 23, y - 4, 19, 5, 1.05, s); horn(ctx, look, x + s * 14, y - 15, 30, 7, 0.42, s); }
        if (horns === 'curved') horn(ctx, look, x + s * 15, y - 14, 31, 7.5, 0.5, s);
        if (horns === 'big') horn(ctx, look, x + s * 15, y - 12, 38, 11, 0.55, s);
    }
    blob(ctx, [[x - 27, y - 6], [x - 20, y - 24], [x, y - 29], [x + 20, y - 24], [x + 27, y - 6], [x + 24, y + 12], [x, y + 21], [x - 24, y + 12]]);
    paint(ctx, look.body, look.line);
    volume(ctx, look, x, y, 26);
    if (far > 0.45) { // one friendly eye at the edge of the cheek
        const ex = x + side * 19, ey = y - 3;
        dot(ctx, ex, ey, 4.4 * far, 6.6);
        paint(ctx, '#ffffff', look.line, 2);
        dot(ctx, ex + side * 0.9, ey + 0.4, 2.9 * far, 4.8);
        ctx.fillStyle = '#2a1a22';
        ctx.fill();
        dot(ctx, ex + side * 0.4, ey - 1.8, 1.2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
    }
    HATS[look.hat?.[0]]?.(ctx, look, x, y, look.hat[1]);
    if (look.spike && look.hat?.[0] !== 'mushroom') for (const [dy, r] of [[-24, 7.5], [-12, 8], [1, 7.5]]) spike(ctx, look, x - turn * 5 * (1 + dy / 40), y + dy, r);
}

const HATS = {
    mushroom(ctx, look, x, y, colour) {
        ctx.beginPath();
        ctx.moveTo(x - 37, y - 2);
        ctx.bezierCurveTo(x - 36, y - 52, x + 36, y - 52, x + 37, y - 2);
        ctx.quadraticCurveTo(x, y + 13, x - 37, y - 2);
        ctx.closePath();
        paint(ctx, colour, look.line);
        volume(ctx, { shade: '#7d1730', light: '#ff9d8c' }, x, y - 14, 34);
        for (const [dx, dy, r] of [[-20, -13, 5.5], [2, -26, 6.5], [21, -16, 5], [-3, -6, 5.5], [15, -1, 3.6], [-27, -1, 3]]) { dot(ctx, x + dx, y + dy, r, r * 0.85); ctx.fillStyle = '#fff8ee'; ctx.fill(); }
    },
    flower(ctx, look, x, y, colour) { flower(ctx, x - 13, y - 21, 14, colour, '#ffd873', look.line, 6); },
    wreath(ctx, look, x, y, colour) {
        for (const [dx, dy, r] of [[-17, -21, 7], [-6, -26, 8], [6, -26, 8], [17, -21, 7]]) tuft(ctx, x + dx, y + dy, r, colour, look.line, 7, dx);
        flower(ctx, x + 4, y - 27, 9, '#5b9df0', '#fff2b0', look.line);
    },
    pebbles(ctx, look, x, y, colour) {
        for (const [dx, dy, r, c] of [[-19, -20, 7, '#5d8fc4'], [18, -21, 7, '#e59a4c'], [-9, -9, 6, '#d9688a'], [10, -8, 6, '#5d8fc4'], [0, -25, 12, colour]]) { dot(ctx, x + dx, y + dy, r * 1.15, r * 0.85); paint(ctx, c, look.line, 2.4); dot(ctx, x + dx + r * 0.3, y + dy - r * 0.3, r * 0.35, r * 0.2); ctx.fillStyle = 'rgb(255 255 255 / 0.7)'; ctx.fill(); }
    },
    mane(ctx, look, x, y, colour) {
        ctx.beginPath();
        ctx.moveTo(x - 17, y - 14);
        for (const [dx, dy, cx, cy] of [[-15, -39, -21, -26], [-5, -31, -9, -31], [1, -46, -3, -40], [7, -31, 5, -34], [16, -39, 12, -31], [17, -14, 22, -26], [3, 4, 14, -4], [-17, -14, -12, -4]]) ctx.quadraticCurveTo(x + cx, y + cy, x + dx, y + dy);
        paint(ctx, colour, look.line, 2.8);
    },
    rays(ctx, look, x, y, colour) {
        for (let i = -3; i <= 3; i++) { ctx.save(); ctx.translate(x, y - 2); ctx.rotate(i * 0.36); ctx.beginPath(); ctx.moveTo(-6, -22); ctx.lineTo(0, -41); ctx.lineTo(6, -22); ctx.closePath(); paint(ctx, colour, look.line, 2.4); ctx.restore(); }
    },
};

function spike(ctx, look, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x - r * 0.72, y + r * 0.55);
    ctx.quadraticCurveTo(x - r * 0.3, y - r * 0.5, x, y - r * 1.25);
    ctx.quadraticCurveTo(x + r * 0.3, y - r * 0.5, x + r * 0.72, y + r * 0.55);
    ctx.quadraticCurveTo(x, y + r * 0.95, x - r * 0.72, y + r * 0.55);
    ctx.closePath();
    paint(ctx, look.spike, look.line, 2.3);
}

// ---- what the skin carries, inside the body ----
const MARKS = {
    spots(ctx, colour) { ctx.fillStyle = colour; for (const [x, y, r] of [[-20, -14, 3.4], [-26, -2, 4.4], [-19, 8, 2.8], [18, -16, 3], [25, -5, 4.6], [19, 7, 3.2], [-13, -26, 2.6], [28, 12, 3], [-29, 14, 3.4]]) { dot(ctx, x, y, r, r * 0.8); ctx.fill(); } },
    drops(ctx, colour) { ctx.fillStyle = colour; for (const [x, y, r] of [[-22, -12, 3.6], [-26, 6, 4.4], [20, -16, 3.4], [26, 0, 4.4], [-13, -25, 2.6], [15, 12, 3]]) { ctx.beginPath(); ctx.moveTo(x, y - r * 1.8); ctx.quadraticCurveTo(x + r * 1.4, y + r, x, y + r); ctx.quadraticCurveTo(x - r * 1.4, y + r, x, y - r * 1.8); ctx.fill(); } },
    snow(ctx, colour) {
        ctx.strokeStyle = colour;
        ctx.lineWidth = 1.7;
        for (const [x, y, r] of [[-22, -10, 7], [23, -4, 8], [-24, 13, 5.5], [15, -22, 4.5]]) for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke(); }
    },
    sparks(ctx, colour) { for (const [x, y, r] of [[-21, -12, 7], [24, -2, 8], [-26, 11, 5.5], [15, -22, 4.6], [17, 16, 4.4]]) star(ctx, x, y, r, colour); },
    gems(ctx, colour) { ctx.fillStyle = colour; for (const [x, y, r] of [[-20, -14, 4.4], [-26, 3, 5], [20, -16, 4.4], [26, 1, 5], [-15, 14, 3.6], [15, 15, 3.6]]) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.75, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.75, y); ctx.fill(); } },
    stripes(ctx, colour) {
        ctx.fillStyle = colour;
        for (const side of [-1, 1]) for (const y of [-26, -12, 2, 16]) { ctx.beginPath(); ctx.moveTo(side * 42, y - 7); ctx.quadraticCurveTo(side * 22, y - 5, side * 11, y + 2); ctx.quadraticCurveTo(side * 24, y + 3, side * 42, y + 2); ctx.fill(); }
    },
    scales(ctx, colour) { ctx.strokeStyle = colour; ctx.lineWidth = 2; for (let row = 0; row < 6; row++) for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.arc(i * 11 + (row % 2) * 5.5, -34 + row * 11, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); } },
    rings(ctx, colour) { ctx.strokeStyle = colour; ctx.lineWidth = 2.2; for (const [x, y, r] of [[-21, -13, 5], [-26, 5, 6], [20, -15, 5], [26, 3, 6], [-14, -27, 3], [15, 16, 4]]) { dot(ctx, x, y, r); ctx.stroke(); } },
    swirls(ctx, colour) {
        ctx.strokeStyle = colour;
        ctx.lineWidth = 2.4;
        for (const [x, y, r, s] of [[-22, -8, 7, 1], [23, -3, 8, -1], [-22, 14, 5, -1], [15, -23, 4.5, 1]]) { ctx.beginPath(); for (let a = 0; a < 9; a += 0.3) ctx.lineTo(x + Math.cos(a) * r * (a / 9) * s, y + Math.sin(a) * r * (a / 9)); ctx.stroke(); }
    },
    cracks(ctx, colour) {
        ctx.strokeStyle = colour;
        ctx.lineWidth = 2.6;
        for (const line of [[[-34, -10], [-25, -6], [-27, 3], [-16, 6]], [[-25, -6], [-17, -14]], [[33, -4], [24, 0], [26, 9], [17, 13]], [[24, 0], [17, -11], [20, -21]]]) { ctx.beginPath(); for (const p of line) ctx.lineTo(...p); ctx.stroke(); }
    },
    stones(ctx, colour, look) { for (const [x, y, r] of [[-17, -17, 8], [18, -15, 7], [-23, 1, 6], [23, 3, 7], [-15, 15, 5.5]]) { blob(ctx, [[x - r, y], [x - r * 0.5, y - r * 0.8], [x + r * 0.7, y - r * 0.7], [x + r, y + r * 0.3], [x, y + r * 0.8]]); paint(ctx, colour, look.line, 2.2); dot(ctx, x + r * 0.2, y - r * 0.25, r * 0.35, r * 0.2); ctx.fillStyle = 'rgb(255 255 255 / 0.45)'; ctx.fill(); } },
    moss(ctx, colour, look) {
        ctx.beginPath();
        const edge = 22;
        for (let i = 0; i <= edge; i++) { const a = (i / edge) * TAU, r = i % 2 ? 1.08 : 0.94; ctx.lineTo(Math.cos(a) * 26 * r, -7 + Math.sin(a) * 24 * r); }
        paint(ctx, colour, look.line, 2.6);
        ctx.fillStyle = mixed(colour, '#d6f08a', 0.45);
        for (let i = 0; i < 26; i++) { dot(ctx, (hash(i) - 0.5) * 42, -7 + (hash(i + 40) - 0.5) * 36, 2.6, 1.7, hash(i + 80) * 3); ctx.fill(); }
        for (const [x, y] of [[-13, -15], [9, -20], [15, -2], [-8, 6], [1, -7]]) flower(ctx, x, y, 4.6, '#ffffff', '#ffd23f', 'rgb(40 70 30 / 0.4)');
    },
};

function body(ctx, look) {
    blob(ctx, [[-15, -40], [15, -40], [26, -26], [35, 2], [31, 25], [0, 35], [-31, 25], [-35, 2], [-26, -26]]);
    paint(ctx, look.body, look.line);
    ctx.save();
    ctx.clip();
    if (look.mark && look.mark[0] !== 'moss' && look.mark[0] !== 'stones') MARKS[look.mark[0]](ctx, look.mark[1], look);
    ctx.restore();
    blob(ctx, [[-15, -40], [15, -40], [26, -26], [35, 2], [31, 25], [0, 35], [-31, 25], [-35, 2], [-26, -26]]);
    volume(ctx, look, 0, -2, 36);
    if (look.mark?.[0] === 'moss' || look.mark?.[0] === 'stones') MARKS[look.mark[0]](ctx, look.mark[1], look);
    if (look.collar) COLLARS[look.collar[0]](ctx, look, look.collar[1]);
    if (look.spike && look.mark?.[0] !== 'moss') for (const [y, r] of [[-27, 8.5], [-13, 9.5], [2, 9]]) spike(ctx, look, 0, y, r);
}

const COLLARS = {
    fluff(ctx, look, colour) { for (const [x, y, r] of [[-20, -33, 9], [20, -33, 9], [-10, -30, 10], [10, -30, 10], [0, -28, 10]]) tuft(ctx, x, y, r, colour, mixed(colour, '#4a5fa6', 0.55), 7, x); },
};

// The hind legs hang back, so their soles look at the child.
function leg(ctx, look, side, sway) {
    const x = side * 27, y = 27 + sway * side * 2;
    blob(ctx, [[x - side * 14, y - 18], [x + side * 10, y - 20], [x + side * 15, y - 4], [x + side * 8, y + 10], [x - side * 8, y + 8]]);
    paint(ctx, look.body, look.line);
    volume(ctx, look, x, y - 6, 17);
    const fx = x + side * 5, fy = y + 13;
    for (const dx of [-7.5, 0, 7.5]) { ctx.beginPath(); ctx.moveTo(fx + dx - 3.4, fy + 6); ctx.quadraticCurveTo(fx + dx, fy + 18, fx + dx + 3.4, fy + 6); ctx.closePath(); paint(ctx, '#f4ead8', look.line, 2.2); }
    dot(ctx, fx, fy, 13, 10.5);
    paint(ctx, look.body, look.line, 3.2);
    ctx.fillStyle = mixed(look.body, '#ffd9c9', 0.62);
    dot(ctx, fx, fy + 1.5, 6.2, 4.6);
    ctx.fill();
    for (const dx of [-6.6, 0, 6.6]) { dot(ctx, fx + dx, fy - 5.2 + Math.abs(dx) * 0.28, 2.2); ctx.fill(); }
}

// ---- tail ----
// It comes towards the child and swings to the side; `sway` -1..1.
function tail(ctx, look, sway) {
    const curl = look.tail?.[0] === 'bands';
    const spine = [];
    const N = 22;
    for (let i = 0; i <= N; i++) {
        const t = i / N, bow = Math.sin(t * Math.PI * 0.95);
        spine.push([sway * (34 * t * t + 10 * bow) + 7 * Math.sin(t * 5) * (1 - Math.abs(sway) * 0.6), 6 + 64 * t - 16 * t ** 4 * (1 + Math.abs(sway) * 0.4), 15.5 * (1 - t) ** 0.85 + 3.6]);
    }
    const side = (i, k) => { const a = spine[Math.max(0, i - 1)], b = spine[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [spine[i][0] - ((b[1] - a[1]) / l) * spine[i][2] * k, spine[i][1] + ((b[0] - a[0]) / l) * spine[i][2] * k]; };
    const path = () => {
        ctx.beginPath();
        for (let i = 0; i <= N; i++) ctx.lineTo(...side(i, 1));
        const [tx, ty, tr] = spine[N];
        ctx.arc(tx, ty, tr, Math.PI, 0, true);
        for (let i = N; i >= 0; i--) ctx.lineTo(...side(i, -1));
        ctx.closePath();
    };
    const [kind, colour] = look.tail ?? [];
    // the root grows out of the back: its colour fades in, and the outline begins a little further down
    const root = ctx.createLinearGradient(0, 4, 0, 26);
    root.addColorStop(0, transparent(look.body));
    root.addColorStop(1, look.body);
    path();
    ctx.fillStyle = root;
    ctx.fill();
    ctx.strokeStyle = look.line;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    for (let i = 4; i <= N; i++) ctx.lineTo(...side(i, 1));
    ctx.arc(spine[N][0], spine[N][1], spine[N][2], Math.PI, 0, true);
    for (let i = N; i >= 4; i--) ctx.lineTo(...side(i, -1));
    ctx.stroke();
    path();
    ctx.save();
    ctx.clip();
    if (kind === 'bands') { ctx.strokeStyle = colour; ctx.lineWidth = 5; for (let i = 7; i < N; i += 3) { ctx.beginPath(); ctx.moveTo(...side(i, 1.2)); ctx.lineTo(spine[i][0], spine[i][1] + 4); ctx.lineTo(...side(i, -1.2)); ctx.stroke(); } }
    if (kind === 'dip') { ctx.fillStyle = colour; ctx.beginPath(); for (let i = N - 9; i <= N; i++) ctx.lineTo(...side(i, 1.5)); ctx.lineTo(spine[N][0], spine[N][1] + 10); for (let i = N; i >= N - 9; i--) ctx.lineTo(...side(i, -1.5)); ctx.fill(); }
    ctx.strokeStyle = look.shade; // shade along the left, light along the right
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 9;
    ctx.beginPath();
    for (let i = 5; i <= N; i++) ctx.lineTo(...side(i, 1));
    ctx.stroke();
    ctx.strokeStyle = look.light;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    for (let i = 6; i <= N - 1; i++) ctx.lineTo(...side(i, -0.42));
    ctx.stroke();
    ctx.restore();
    if (look.spike) for (const i of [5, 10, 15]) spike(ctx, look, spine[i][0], spine[i][1] - 2, 8.6 - i * 0.28);
    const [tx, ty] = spine[N];
    if (curl) { ctx.lineCap = 'round'; for (const [w, c] of [[10, look.line], [5, colour]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(tx + 7, ty + 1, 7, Math.PI * 0.9, Math.PI * 2.4); ctx.stroke(); } }
    TIPS[kind]?.(ctx, look, tx, ty, colour, sway);
}

const TIPS = {
    leaf(ctx, look, x, y, colour, sway) {
        ctx.save();
        ctx.translate(x, y - 2);
        ctx.rotate(0.35 + sway * 0.5);
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.bezierCurveTo(-22, -4, -15, -26, 2, -38);
        ctx.bezierCurveTo(17, -24, 20, -4, 0, 6);
        paint(ctx, colour, look.line, 3);
        ctx.strokeStyle = mixed(colour, '#24501c', 0.5);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, 5);
        ctx.lineTo(2, -31);
        for (const h of [-4, -13, -21]) { ctx.moveTo(0.5, h); ctx.lineTo(-9, h - 6); ctx.moveTo(1, h); ctx.lineTo(10, h - 7); }
        ctx.stroke();
        ctx.restore();
    },
    fern(ctx, look, x, y, colour) {
        for (let i = 0; i < 7; i++) { ctx.save(); ctx.translate(x, y); ctx.rotate(-1.5 + i * 0.5); ctx.beginPath(); ctx.moveTo(-2, 0); ctx.bezierCurveTo(-8, -9, -5, -19, 1, -25); ctx.bezierCurveTo(6, -18, 8, -8, 2, 0); paint(ctx, i % 2 ? colour : mixed(colour, '#c8ec7a', 0.3), look.line, 2.2); ctx.restore(); }
    },
    moss(ctx, look, x, y, colour) { tuft(ctx, x, y, 12, colour, look.line, 9, 0.4); tuft(ctx, x + 2, y - 3, 6, mixed(colour, '#d6f08a', 0.4), 'rgb(0 0 0 / 0)', 7); },
    fluff(ctx, look, x, y, colour) { tuft(ctx, x, y, 13, colour, mixed(colour, '#4a5fa6', 0.6), 8, 0.3); },
    lily(ctx, look, x, y, colour) {
        dot(ctx, x, y + 4, 19, 8);
        paint(ctx, '#5da24a', look.line, 2.8);
        for (const [a, h] of [[-1.15, 19], [1.15, 19], [-0.62, 23], [0.62, 23], [0, 25]]) { ctx.save(); ctx.translate(x, y + 2); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-8, -7, -6, -h * 0.75, 0, -h); ctx.bezierCurveTo(6, -h * 0.75, 8, -7, 0, 0); paint(ctx, colour, look.line, 2); ctx.restore(); }
        dot(ctx, x, y - 3, 5.5, 4);
        paint(ctx, '#ffc93d', look.line, 1.6);
    },
};

/**
 * One picture of the dragon from behind around 0, 0 (see BACK_BOX for its size).
 * pose: { flap: -1..1 wings down or up, turn: -1..1 looks left or right, sway: -1..1 where the tail swings }
 */
export function drawBack(ctx, look, { flap = 0, turn = 0, sway = 0 } = {}) {
    ctx.save();
    ctx.lineJoin = ctx.lineCap = 'round';
    head(ctx, look, turn);
    for (const side of [-1, 1]) wing(ctx, look, side, flap);
    for (const side of [-1, 1]) leg(ctx, look, side, sway);
    body(ctx, look);
    tail(ctx, look, sway);
    ctx.restore();
}
