// Paints the secluded valley of "Funkenfluss" once, in full evening light; the grey over it is made while playing.
// A hollow world: at both sides the land climbs up and closes far overhead. Far things are soft and have no lines,
// near ones a thin one. Colours from the painted world, mixed with dusk.
import { MAP_COLORS, WORLD_COLORS } from '../../data/palette.js';

const TAU = Math.PI * 2;
const USUAL = 480; // px: the widest valley that is played in; a wider painting has more of everything
const DUSK = '#5b4a86', NIGHT = '#1f2a4d', PEACH = '#ffc79a', INK = 'rgb(38 48 58 / 0.4)';
const LAND = MAP_COLORS; // the greens of the map: rich enough to stay green under the evening
const DEEP = '#1e4638'; // what near ground goes to: the shaded hill of the title picture

const channels = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const mixed = (a, b, share) => { const [from, to] = [channels(a), channels(b)]; return `#${from.map((each, i) => Math.round(each + (to[i] - each) * share).toString(16).padStart(2, '0')).join('')}`; };
const see = (hex, alpha) => `rgb(${channels(hex).join(' ')} / ${alpha})`;

/** Always the same scattered numbers 0..1, so the valley looks the same every time. */
function scatter(start) {
    let at = start;
    return () => { at += 1; const x = Math.sin(at * 127.1 + start * 311.7) * 43758.5453; return x - Math.floor(x); };
}

function dab(ctx, x, y, rx, ry, turn = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, turn, 0, TAU);
    ctx.fill();
}

function overhead(ctx, { width, height }, horizon) {
    const chance = scatter(1), rest = ctx.createLinearGradient(0, 0, 0, horizon);
    rest.addColorStop(0, '#22315a');
    rest.addColorStop(0.55, '#3d4f7d');
    rest.addColorStop(1, '#7d7fa8');
    ctx.fillStyle = rest;
    ctx.fillRect(0, 0, width, height);
    // the far side of the hollow world: fields, woods and lakes that follow the curve overhead
    const land = [mixed(WORLD_COLORS.grass, NIGHT, 0.45), mixed(WORLD_COLORS.wood, NIGHT, 0.6), mixed(WORLD_COLORS.water, NIGHT, 0.35), mixed(WORLD_COLORS.sand, DUSK, 0.6)];
    for (let i = 0; i < 90; i++) {
        const a = Math.PI * (1.02 + 0.96 * chance()), far = 0.72 + 0.55 * chance(), size = 10 + 30 * chance() * far;
        ctx.fillStyle = see(land[Math.floor(chance() * land.length)], 0.26 + 0.3 * chance());
        dab(ctx, width / 2 + Math.cos(a) * width * 0.66 * far, horizon + Math.sin(a) * horizon * 0.98 * far, size * 1.7, size * 0.42, a + Math.PI / 2);
    }
    for (let i = 0; i < 34; i++) { // villages with lit windows
        const a = Math.PI * (1.05 + 0.9 * chance()), far = 0.8 + 0.4 * chance();
        ctx.fillStyle = see('#ffe2a0', 0.35 + 0.5 * chance());
        dab(ctx, width / 2 + Math.cos(a) * width * 0.62 * far, horizon + Math.sin(a) * horizon * 0.95 * far, 1, 1);
    }
    // evening haze where the valley opens
    ctx.save();
    ctx.translate(width / 2, horizon);
    ctx.scale(width * 0.66, horizon * 0.72);
    const haze = ctx.createRadialGradient(0, 0, 0.02, 0, 0, 1);
    haze.addColorStop(0, see('#ffe6b8', 1));
    haze.addColorStop(0.22, see(PEACH, 0.95));
    haze.addColorStop(0.5, see('#d58aa0', 0.7));
    haze.addColorStop(0.78, see('#7f6aa8', 0.36));
    haze.addColorStop(1, see(DUSK, 0));
    ctx.fillStyle = haze;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}

// A slope that comes down from both sides towards the middle.
function slopes(ctx, { width }, foot, rise, color, light, start) {
    const chance = scatter(start), bumps = Array.from({ length: 14 }, chance);
    const top = (x) => {
        const side = Math.abs(x / width - 0.5) * 2, at = (x / width) * 12, i = Math.floor(at), f = at - i, e = f * f * (3 - 2 * f);
        return foot - rise * side ** 1.5 * (0.78 + 0.44 * (bumps[i] * (1 - e) + bumps[i + 1] * e));
    };
    const fill = ctx.createLinearGradient(0, foot - rise, 0, foot);
    fill.addColorStop(0, color);
    fill.addColorStop(1, light);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, foot + 8);
    for (let x = 0; x <= width + 4; x += 4) ctx.lineTo(x, top(Math.min(x, width)));
    ctx.lineTo(width, foot + 8);
    ctx.fill();
    return top;
}

function floor(ctx, { width, height }, horizon) {
    const chance = scatter(7), deep = height - horizon, fill = ctx.createLinearGradient(0, horizon - 4, 0, height);
    fill.addColorStop(0, mixed(LAND.grass, PEACH, 0.45));
    fill.addColorStop(0.16, mixed(LAND.grass, '#88a86a', 0.35));
    fill.addColorStop(0.55, mixed(LAND.wood, '#3f7a55', 0.35));
    fill.addColorStop(1, mixed(LAND.hedge, DEEP, 0.6));
    ctx.fillStyle = fill;
    const rim = (x) => horizon - 2 - 30 * Math.abs(x / width - 0.5) ** 2 * 4; // the land climbs up at both sides
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 6; x += 6) ctx.lineTo(x, rim(x));
    ctx.lineTo(width, height);
    ctx.fill();
    // low hills, one behind the other, that climb towards the sides
    const hills = 6;
    for (let i = 0; i < hills; i++) {
        // far hills stand in the evening's warm light, near ones are deeper and cooler
        const near = ((i + 0.55) / hills) ** 1.35, foot = horizon + near * deep, high = 8 + 34 * near, phase = chance() * TAU, tone = mixed(mixed(mixed(LAND.grass, PEACH, 0.42 * (1 - near)), LAND.wood, 0.25 + 0.45 * chance()), DEEP, 0.12 + 0.4 * near);
        const top = (x) => foot - high * (0.35 * Math.sin((x / width) * (5 + i) + phase) + 0.2 * Math.sin((x / width) * (11 - i) + phase * 2) + 1.9 * Math.abs(x / width - 0.5) ** 1.6 * 2);
        const shade = ctx.createLinearGradient(0, foot - high * 1.6, 0, foot + 26 + 90 * near);
        shade.addColorStop(0, see(mixed(tone, '#fff0b8', 0.3), 0.95));
        shade.addColorStop(0.3, see(tone, 0.85));
        shade.addColorStop(1, see(mixed(tone, '#2d6a56', 0.5), 0));
        ctx.fillStyle = see('#2b5a58', 0.22); // the hollow behind it lies in shadow
        ctx.beginPath();
        ctx.moveTo(0, foot + 6);
        for (let x = 0; x <= width + 6; x += 6) ctx.lineTo(x, top(x) - 5 - 5 * near);
        ctx.lineTo(width, foot + 6);
        ctx.fill();
        ctx.fillStyle = shade;
        ctx.beginPath();
        ctx.moveTo(0, foot + 30 + 100 * near);
        for (let x = 0; x <= width + 6; x += 6) ctx.lineTo(x, top(x));
        ctx.lineTo(width, foot + 30 + 100 * near);
        ctx.fill();
    }
    const tones = [LAND.grass, mixed(LAND.wood, '#2c5f4c', 0.45), LAND.garden, '#d8cf7a', mixed(LAND.hedge, '#29566a', 0.4)];
    const more = Math.max(1, width / USUAL);
    for (let i = 0; i < 260 * more; i++) { // broad, flat strokes that grow towards the front
        const near = chance() ** 1.4, y = horizon + near * deep, size = 5 + 44 * near;
        ctx.fillStyle = see(tones[Math.floor(chance() * tones.length)], 0.1 + 0.14 * chance());
        dab(ctx, chance() * width, y, size * (1 + chance()), size * (0.16 + 0.12 * chance()), (chance() - 0.5) * 0.12);
    }
    const front = ctx.createLinearGradient(0, horizon + deep * 0.35, 0, height); // the foreground lies in the shade of the evening
    front.addColorStop(0, see(DEEP, 0));
    front.addColorStop(1, see(DEEP, 0.4));
    ctx.fillStyle = front;
    ctx.fillRect(0, horizon, width, deep);
    ctx.lineCap = 'round';
    for (let i = 0; i < 700 * more; i++) { // blades of grass
        const near = 0.08 + 0.92 * chance() ** 0.8, x = chance() * width, y = horizon + near * deep, tall = 2 + 9 * near;
        ctx.strokeStyle = see(tones[Math.floor(chance() * tones.length)], 0.22 + 0.3 * chance());
        ctx.lineWidth = 0.6 + near * 1.1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + (chance() - 0.5) * 2, y - tall * 0.6, x + (chance() - 0.5) * tall * 0.8, y - tall);
        ctx.stroke();
    }
}

/** Middle of the river bed at a height: it winds a little, less and less towards the sun. */
const bedX = (layout, horizon, y) => { const near = (y - horizon) / (layout.sunY - horizon); return layout.sunX + Math.sin(near * 7.5) * 16 * (1 - near) * Math.min(1, near * 4); };

function river(ctx, layout, horizon) {
    const chance = scatter(11), { sunY } = layout, half = (y) => 5 + 40 * ((y - horizon) / (sunY - horizon)) ** 1.3;
    const bank = (wider, color) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let y = horizon; y <= sunY + 26; y += 6) ctx.lineTo(bedX(layout, horizon, y) - half(y) * wider, y);
        for (let y = sunY + 26; y >= horizon; y -= 6) ctx.lineTo(bedX(layout, horizon, y) + half(y) * wider, y);
        ctx.fill();
    };
    bank(1.22, see(mixed(WORLD_COLORS.path, '#4c6a4c', 0.5), 0.55));
    bank(1, mixed(WORLD_COLORS.path, '#7a6a72', 0.42));
    bank(0.72, see(mixed(WORLD_COLORS.sand, '#8a6f7c', 0.4), 0.75));
    for (let i = 0; i < 110; i++) { // pebbles, most of them at the banks
        const near = chance() ** 0.8, y = horizon + 6 + near * (sunY + 14 - horizon), side = chance() < 0.5 ? -1 : 1, away = 0.62 + 0.5 * chance() ** 2, size = 1.2 + 6 * near * (0.5 + chance());
        const x = bedX(layout, horizon, y) + side * half(y) * (chance() < 0.75 ? away : away * 0.6 * chance());
        ctx.fillStyle = see('#3a4650', 0.35);
        dab(ctx, x + size * 0.12, y + size * 0.28, size, size * 0.55);
        ctx.fillStyle = mixed(['#a7a3a8', '#c4b7a4', '#8f9aa6'][Math.floor(chance() * 3)], '#5a5a72', 0.2 * chance());
        dab(ctx, x, y, size, size * 0.62);
        ctx.fillStyle = see('#fff0d0', 0.35);
        dab(ctx, x - side * size * 0.25, y - size * 0.18, size * 0.5, size * 0.2);
    }
}

function tree(ctx, x, y, size, chance, middle) {
    const lit = x < middle ? 1 : -1, near = Math.min(1, size / 70);
    const leaf = mixed(mixed(LAND.wood, '#2f6b56', 0.3 + 0.3 * chance()), PEACH, 0.3 * (1 - near));
    ctx.fillStyle = see('#233b3a', 0.3);
    dab(ctx, x - lit * size * 0.1, y, size * 0.5, size * 0.12);
    ctx.fillStyle = mixed('#7a5a44', '#4c3f5a', 0.4);
    ctx.beginPath();
    ctx.moveTo(x - size * 0.07, y);
    ctx.quadraticCurveTo(x - size * 0.03, y - size * 0.3, x - size * 0.05, y - size * 0.5);
    ctx.lineTo(x + size * 0.05, y - size * 0.5);
    ctx.quadraticCurveTo(x + size * 0.03, y - size * 0.3, x + size * 0.09, y);
    ctx.fill();
    const puffs = [[-0.27, -0.55, 0.24], [0.27, -0.56, 0.23], [0, -0.5, 0.26], [-0.15, -0.8, 0.25], [0.17, -0.82, 0.23], [0.01, -0.98, 0.2]].map(([dx, dy, r]) => [x + dx * size, y + dy * size, r * size * (0.9 + 0.25 * chance())]);
    if (near > 0.45) { // only a near tree has a thin line
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        for (const [px, py, r] of puffs) { ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.stroke(); }
    }
    ctx.fillStyle = mixed(leaf, '#21505a', 0.3);
    for (const [px, py, r] of puffs) dab(ctx, px, py, r, r);
    ctx.fillStyle = leaf;
    for (const [px, py, r] of puffs) dab(ctx, px + lit * r * 0.16, py - r * 0.12, r * 0.8, r * 0.78);
    for (let i = 0; i < 26; i++) { // leaves in the light
        const [px, py, r] = puffs[Math.floor(chance() * puffs.length)], a = chance() * TAU, out = chance() * 0.7;
        ctx.fillStyle = see(chance() < 0.6 ? WORLD_COLORS.grass : '#ffe0a0', 0.2 + 0.3 * chance());
        dab(ctx, px + lit * r * 0.25 + Math.cos(a) * r * out, py - r * 0.1 + Math.sin(a) * r * out, size * 0.035 + 1, size * 0.022 + 0.6, a);
    }
}

function rock(ctx, x, y, size, chance) {
    const corners = Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i / 8) * Math.PI, r = size * (0.86 + 0.24 * chance()); return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.72]; });
    ctx.fillStyle = see('#1f3338', 0.35);
    dab(ctx, x, y + size * 0.04, size * 1.12, size * 0.2);
    ctx.beginPath();
    for (const [px, py] of corners) ctx.lineTo(px, py);
    ctx.quadraticCurveTo(x, y + size * 0.22, corners[0][0], corners[0][1]);
    const fill = ctx.createLinearGradient(x - size, y - size, x + size, y);
    fill.addColorStop(0, '#a9a2ae');
    fill.addColorStop(1, '#5d6078');
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = see(WORLD_COLORS.hedge, 0.75); // moss
    for (let i = 0; i < 6; i++) dab(ctx, x + (chance() - 0.5) * size * 1.2, y - size * (0.4 + 0.2 * chance()), size * 0.24, size * 0.09, (chance() - 0.5) * 0.5);
}

function foreground(ctx, layout) {
    const chance = scatter(41), { width, height, sunX, sunY } = layout;
    rock(ctx, sunX - 30, height - 4, 17, chance);
    rock(ctx, sunX + 28, height - 2, 20, chance);
    for (let i = 0; i < 46 * Math.max(1, width / USUAL); i++) { // flowers that glow a little in the evening
        const x = chance() * width, y = sunY - 30 + chance() * (height - sunY + 20);
        if (Math.abs(x - sunX) < 62) continue;
        const size = 1.6 + 2.2 * chance(), color = ['#ffe27a', '#ff9fb0', '#fff3e0', '#9fd8ff'][Math.floor(chance() * 4)];
        ctx.fillStyle = see(color, 0.18);
        dab(ctx, x, y, size * 3, size * 3);
        ctx.fillStyle = color;
        for (let petal = 0; petal < 5; petal++) dab(ctx, x + Math.cos((petal * TAU) / 5) * size, y + Math.sin((petal * TAU) / 5) * size * 0.8, size * 0.62, size * 0.55);
        ctx.fillStyle = '#c98a2e';
        dab(ctx, x, y, size * 0.45, size * 0.4);
    }
}

/**
 * The valley in full light on a new canvas of layout.width x layout.height, `ratio` px for each.
 * hill: the painted hill (art/ember/hill.webp) once it is there; without it the valley is drawn here, in its evening.
 */
export function paintValley(layout, ratio, hill = null) {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.width = Math.round(layout.width * ratio);
    canvas.height = Math.round(layout.height * ratio);
    ctx.scale(canvas.width / layout.width, canvas.height / layout.height);
    if (hill) {
        const { left, top, width: wide, height: high } = layout.hill;
        ctx.drawImage(hill, left, top, wide, high);
        return canvas;
    }
    const { width, height, topY, lowY } = layout, horizon = topY - 8, chance = scatter(3);
    overhead(ctx, layout, horizon);
    slopes(ctx, layout, horizon + 2, horizon * 0.62, '#77739f', '#e2a99f', 2);
    const cliff = slopes(ctx, layout, horizon + 4, horizon * 0.42, '#5f7590', '#cfa79a', 5);
    const fallX = width * 0.2, fallTop = cliff(fallX) + 3; // a waterfall far away, with its mist
    for (let thread = 0; thread < 4; thread++) {
        ctx.strokeStyle = see('#f2faff', 0.45);
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(fallX + thread * 0.9, fallTop);
        ctx.lineTo(fallX + thread * 1.5 - 1, horizon);
        ctx.stroke();
    }
    ctx.fillStyle = see('#f2faff', 0.12);
    for (let puff = 0; puff < 5; puff++) dab(ctx, fallX + (puff - 2) * 4, horizon - 12, 9, 5);
    slopes(ctx, layout, horizon + 6, horizon * 0.2, mixed(WORLD_COLORS.wood, '#5a7690', 0.5), mixed(WORLD_COLORS.grass, PEACH, 0.5), 9);
    floor(ctx, layout, horizon);
    river(ctx, layout, horizon);
    // woods at both sides, from far to near; the middle and the place of the gates stay open
    const trees = Array.from({ length: Math.round(34 * Math.max(1, width / USUAL)) }, () => ({ near: chance() ** 1.2 * 0.62, side: chance() < 0.5 ? -1 : 1, out: chance() })).sort((a, b) => a.near - b.near);
    for (const { near, side, out } of trees) {
        const y = horizon + 5 + near * (height - horizon), size = 11 + 86 * near;
        if (y > lowY + 26) continue;
        tree(ctx, width / 2 + side * (0.17 * Math.min(width, USUAL) + width * (0.22 * near + 0.3 * out)), y, size, chance, width / 2);
    }
    for (const [x, y, size] of [[0.06, 0.2, 15], [0.95, 0.12, 13], [0.36, 0.42, 9], [0.66, 0.62, 10]]) rock(ctx, x * width, lowY + y * (height - lowY), size, chance);
    foreground(ctx, layout);
    return canvas;
}
