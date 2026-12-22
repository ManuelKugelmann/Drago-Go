// Sky and far land behind the course: soft shapes without outlines, in layers that slide sideways in a bend, the
// nearer the faster. Every layer is painted once and closes into a ring.
import { sheet } from './art.js';
import { seeded } from '../../dragons/random.js';

const TAU = Math.PI * 2;
const SHIFT = [0.32, 0.55, 0.9]; // how far each ridge slides when the way turns
const TALL = [128, 92, 62];      // css px, far to near
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mixed = (a, b, share) => `rgb(${channels(a).map((v, i) => Math.round(v + (channels(b)[i] - v) * share)).join(' ')})`;

// Heights of a skyline, 0..1, that end where they begin.
const SHAPES = {
    hills: (u, r) => 0.42 + 0.2 * Math.sin(u * TAU * 2 + r[0]) + 0.13 * Math.sin(u * TAU * 5 + r[1]) + 0.05 * Math.sin(u * TAU * 11 + r[2]),
    dunes: (u, r) => 0.34 + 0.2 * Math.abs(Math.sin(u * TAU * 1.5 + r[0])) + 0.12 * Math.abs(Math.sin(u * TAU * 3.5 + r[1])),
    woods: (u, r) => 0.36 + 0.12 * Math.sin(u * TAU * 3 + r[0]) + 0.05 * Math.sin(u * TAU * 7 + r[1]),
};

function skyline(shape, random) {
    const r = [random() * TAU, random() * TAU, random() * TAU];
    if (SHAPES[shape]) return (u) => SHAPES[shape](u, r);
    if (shape === 'mesa') { // table mountains
        const tables = Array.from({ length: 6 }, (_, i) => ({ at: (i + 0.2 + 0.6 * random()) / 6, half: 0.02 + 0.035 * random(), tall: 0.45 + 0.4 * random() }));
        return (u) => Math.max(0.24, ...tables.map(({ at, half, tall }) => { const d = Math.abs(u - at); return tall * Math.min(1, Math.max(0, (half * 1.5 - d) / (half * 0.5))); }));
    }
    const count = shape === 'volcano' ? 4 : 9; // peaks: broken lines from summit to summit
    const peaks = Array.from({ length: count }, (_, i) => ({ at: (i + 0.25 + 0.5 * random()) / count, tall: 0.55 + 0.42 * random() }));
    const lows = peaks.map(() => 0.2 + 0.16 * random());
    return (u) => {
        for (let i = -1; i < count; i++) {
            const a = peaks[(i + count) % count], b = peaks[(i + 1) % count];
            const from = a.at + (i < 0 ? -1 : 0), to = b.at + (i + 1 >= count ? 1 : 0);
            if (u < from || u > to) continue;
            const t = (u - from) / (to - from), low = lows[(i + count) % count];
            const h = t < 0.5 ? a.tall + (low - a.tall) * (t * 2) ** 0.85 : low + (b.tall - low) * ((t - 0.5) * 2) ** 1.18;
            const flat = shape === 'volcano' ? Math.min(h, (t < 0.5 ? a.tall : b.tall) - 0.1) : h;
            return flat + 0.02 * Math.sin(u * TAU * 40);
        }
        return 0.3;
    };
}

function ridge(width, tall, ratio, [shape, color], land, near, seed) {
    const random = seeded(seed), line = skyline(shape, random);
    const canvas = sheet(width * ratio, tall * ratio), ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    const y = (x) => tall * (1 - 0.92 * line(((x % width) + width) % width / width));
    const body = ctx.createLinearGradient(0, 0, 0, tall);
    body.addColorStop(0, color);
    body.addColorStop(1, mixed(color, land.haze, 0.72));
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(0, tall + 2);
    for (let x = 0; x <= width; x += 2) ctx.lineTo(x, y(x));
    ctx.lineTo(width, tall + 2);
    ctx.fill();
    if (shape === 'woods') { // round crowns along the ridge
        for (let x = 0; x < width; x += 7 + 6 * random()) {
            const r = 6 + 7 * random(), top = y(x) + 2;
            for (const at of [x, x - width, x + width]) { ctx.fillStyle = mixed(color, '#ffffff', random() * 0.12); ctx.beginPath(); ctx.arc(at, top, r, 0, TAU); ctx.fill(); }
        }
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = body;
        ctx.globalAlpha = 0.55;
        ctx.fillRect(0, 0, width, tall);
        ctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = 'source-atop';
    if (shape === 'peaks' || shape === 'volcano') { // the side away from the sun lies in shade, snow or a warm glow on the summits
        for (let x = 0; x < width; x += 2) {
            const falling = y(x + 2) > y(x);
            ctx.fillStyle = falling ? mixed(color, '#35507a', 0.16) : mixed(color, '#ffffff', 0.12);
            ctx.globalAlpha = 0.7;
            ctx.fillRect(x, y(x), 2.2, tall * 0.62);
        }
        ctx.globalAlpha = shape === 'peaks' ? 0.92 : 0.6;
        ctx.fillStyle = shape === 'peaks' ? '#ffffff' : '#ffb27a';
        ctx.beginPath();
        for (let x = 0; x <= width; x += 3) { const top = y(x), snow = tall * 0.47 - top; if (snow > 0) ctx.rect(x, top - 1, 3.2, snow * (0.45 + 0.3 * Math.abs(Math.sin(x * 0.31) * Math.sin(x * 0.083)))); }
        ctx.fill();
        const fade = ctx.createLinearGradient(0, tall * 0.35, 0, tall);
        fade.addColorStop(0, `rgb(${channels(land.haze).join(' ')} / 0)`);
        fade.addColorStop(1, land.haze);
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = fade;
        ctx.fillRect(0, 0, width, tall);
    } else { // broad soft brush strokes along the slope
        for (let i = 0; i < width / 14; i++) {
            const x = random() * width, w = 26 + 50 * random(), top = y(x) + 6 + random() * tall * 0.4;
            ctx.globalAlpha = 0.1;
            ctx.fillStyle = random() < 0.55 ? '#ffffff' : '#2c4a5c';
            for (const at of [x, x - width]) { ctx.beginPath(); ctx.ellipse(at, top, w, 4 + 5 * random(), 0, 0, TAU); ctx.fill(); }
        }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    return { canvas, width, tall, shift: near };
}

function cloud(ctx, x, y, size, color, shade) {
    const puffs = [[-1.1, 0.1, 0.46], [-0.55, -0.22, 0.62], [0.1, -0.4, 0.74], [0.72, -0.14, 0.58], [1.2, 0.12, 0.4]];
    for (const [dy, fill] of [[0.13, shade], [0, color]]) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        for (const [dx, up, r] of puffs) { ctx.moveTo(x + (dx + r) * size, y + (up + dy) * size); ctx.arc(x + dx * size, y + (up + dy) * size, r * size, 0, TAU); }
        ctx.rect(x - 1.1 * size, y + (dy - 0.1) * size, 2.3 * size, 0.55 * size);
        ctx.fill();
    }
}

/** Paints sky, clouds and ridges for a picture `width` wide whose horizon lies `horizon` below its top. */
export function prepareBackdrop(land, width, horizon, ratio) {
    const sky = sheet(width * ratio, (horizon + 40) * ratio), ctx = sky.getContext('2d', { alpha: false });
    ctx.scale(ratio, ratio);
    const down = ctx.createLinearGradient(0, 0, 0, horizon);
    land.sky.forEach((color, i) => down.addColorStop([0, 0.55, 1][i], color));
    ctx.fillStyle = down;
    ctx.fillRect(0, 0, width, horizon + 40);
    const foot = ctx.createLinearGradient(0, horizon - 14, 0, horizon + 10); // where the ground dips, the far plain shows
    foot.addColorStop(0, `rgb(${channels(land.haze).join(' ')} / 0)`);
    foot.addColorStop(1, land.haze);
    ctx.fillStyle = foot;
    ctx.fillRect(0, horizon - 14, width, 54);
    const sx = width * 0.76, sy = horizon * 0.56, glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 130);
    glow.addColorStop(0, land.sun);
    glow.addColorStop(0.16, land.sun);
    glow.addColorStop(0.2, `rgb(${channels(land.sun).join(' ')} / 0.5)`);
    glow.addColorStop(1, `rgb(${channels(land.sun).join(' ')} / 0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, horizon + 40);

    const ring = Math.ceil(width * 2.2), random = seeded(41);
    const clouds = sheet(ring * ratio, horizon * ratio), over = clouds.getContext('2d');
    over.scale(ratio, ratio);
    for (let i = 0; i < 7; i++) {
        const x = (i + 0.2 + 0.6 * random()) * (ring / 7), y = horizon * (0.18 + 0.6 * random()), size = (14 + 16 * random()) * (0.6 + 0.6 * (1 - y / horizon));
        over.globalAlpha = 0.9;
        for (const at of [x, x - ring, x + ring]) cloud(over, at, y, size, mixed('#ffffff', land.sun, 0.4), mixed(land.sky[1], '#ffffff', 0.45));
    }
    return {
        sky, horizon,
        layers: [{ canvas: clouds, width: ring, tall: horizon, shift: 0.16, drift: 3, clouds: true }, ...land.ridges.map((entry, i) => ridge(ring, TALL[i], ratio, entry, land, SHIFT[i], 100 + i * 7))],
    };
}

/** turned: how far the way has turned so far, in css px of a far point; drop: css px the ground ends below the horizon. */
export function drawBackdrop(ctx, backdrop, width, turned, drop, seconds) {
    const { sky, horizon, layers } = backdrop;
    ctx.drawImage(sky, 0, 0, width, horizon + 40);
    for (const { canvas, width: ring, tall, shift, drift = 0, clouds } of layers) {
        const y = clouds ? 0 : horizon - tall + 3 + drop;
        let x = (-turned * shift - drift * seconds) % ring;
        if (x > 0) x -= ring;
        for (; x < width; x += ring) ctx.drawImage(canvas, x, y, ring, tall);
    }
}
