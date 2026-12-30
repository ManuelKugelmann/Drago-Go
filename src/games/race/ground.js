// The ground with the way in it, painted once as a few flat pictures seen from above: the nearer, the finer.
// The course is then laid down row by row (scene.js), each row a strip from the picture that is wide enough for it.
import { breather, channels, mixed, sheet, picture } from './art.js';
import { seeded } from '../../dragons/random.js';
import { HALF } from './track.js';
import { layPainted } from './painted-ground.js';

// half: metres from the middle of the way to the edge of the picture. deep: metres of way until it repeats.
const LEVELS = [
    { half: 11, deep: 24, width: 1024, height: 1024 },
    { half: 27, deep: 48, width: 1024, height: 1024 },
    { half: 92, deep: 96, width: 1024, height: 512 },
    { half: 330, deep: 96, width: 1024, height: 192 },
    { half: 1100, deep: 96, width: 1024, height: 64 }, // for the far end of a sharp bend
];
const TILE = 15; // metres one painted texture covers
const TAU = Math.PI * 2;
const SHORT = 0.65; // what lies round on the ground is painted this much shorter along the way: right under the eye the view pulls it long

function layer(ctx, { width, height, half, deep }, art, { color, wash }, veil) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);
    const columns = Math.ceil((2 * half) / TILE), rows = 2 * Math.max(1, Math.round(deep / TILE / 2)); // even, so the ends of the picture meet
    if (art && columns < 14) {
        const wide = (width * TILE) / (2 * half), tall = height / rows;
        ctx.imageSmoothingQuality = 'high';
        for (let i = 0; i < columns; i++) for (let k = 0; k < rows; k++) { // every second one mirrored: the paintings do not repeat without a seam
            ctx.save();
            ctx.translate((i + 0.5) * wide, (k + 0.5) * tall);
            ctx.scale(i % 2 ? -1 : 1, k % 2 ? -1 : 1);
            ctx.drawImage(art, -wide / 2 - 0.5, -tall / 2 - 0.5, wide + 1, tall + 1);
            ctx.restore();
        }
    }
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);
    if (veil) { ctx.globalAlpha = veil.share; ctx.fillStyle = veil.haze; ctx.fillRect(0, 0, width, height); ctx.globalAlpha = 1; }
}

function paintLevel(level, land, art, veil) {
    const { width, height, half, deep } = level;
    const canvas = sheet(width, height), ctx = canvas.getContext('2d', { alpha: false });
    const px = width / (2 * half), pz = height / deep;
    const X = (x) => (x + half) * px, Z = (z) => height - z * pz;
    const random = seeded(Math.round(half) * 77);
    // what crosses the seam is drawn on both sides of it
    const wrapped = (z, reach, draw) => { for (const shift of [0, deep, -deep]) if (z + shift > -reach && z + shift < deep + reach) draw(z + shift); };
    layer(ctx, level, art.ground, land.ground, veil);

    // stripes of lighter and darker ground: they rush past and show the speed
    const bands = (into, share) => {
        const high = Math.max(1, Math.round(pz / 3));
        for (let y = 0; y < height; y += high) { into.fillStyle = `rgb(255 255 240 / ${(land.bands * share * (0.5 + 0.5 * Math.sin((y / pz / 12) * TAU))).toFixed(3)})`; into.fillRect(0, y, width, high); }
    };
    bands(ctx, 2);

    if (px > 8) { // brush strokes, tufts and small flowers
        for (let i = 0; i < half * deep * 0.5; i++) {
            const x = (random() * 2 - 1) * half, z = random() * deep, long = 0.5 + random() * 1.1, light = random() < 0.5;
            ctx.strokeStyle = light ? 'rgb(255 255 225 / 0.2)' : 'rgb(40 60 40 / 0.1)';
            ctx.lineWidth = 0.09 * px + 1;
            wrapped(z, 2, (at) => { ctx.beginPath(); ctx.moveTo(X(x), Z(at)); ctx.quadraticCurveTo(X(x + 0.12), Z(at + long / 2), X(x + 0.3), Z(at + long)); ctx.stroke(); });
        }
        for (let i = 0; i < half * deep * 0.12; i++) {
            const x = (random() * 2 - 1) * half, z = random() * deep, r = 0.06 + 0.07 * random();
            if (Math.abs(x) < HALF + 0.9) continue;
            ctx.fillStyle = land.dots[Math.floor(random() * land.dots.length)];
            const bunch = Array.from({ length: 3 + Math.floor(random() * 3) }, () => [(random() - 0.5) * 1.1, (random() - 0.5) * 1.6]);
            wrapped(z, 2, (at) => { for (const [dx, dz] of bunch) { ctx.beginPath(); ctx.ellipse(X(x + dx), Z(at + dz), r * px, r * pz * SHORT, 0, 0, TAU); ctx.fill(); } });
        }
    }

    // the way itself, with a soft uneven rim
    const wave = (z, side) => 0.26 * Math.sin((z / 24) * TAU * 2 + side * 2) + 0.17 * Math.sin((z / 24) * TAU * 5 + side) + 0.09 * Math.sin((z / 24) * TAU * 9 + side * 3);
    const outline = (left, right, more) => {
        ctx.beginPath();
        for (let y = -3; y <= height + 3; y += 3) ctx.lineTo(X(right + more + wave((height - y) / pz, right)), y);
        for (let y = height + 3; y >= -3; y -= 3) ctx.lineTo(X(left - more - wave((height - y) / pz, left)), y);
        ctx.closePath();
    };
    const filled = (color, share, ...shape) => { outline(...shape); ctx.globalAlpha = share; ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha = 1; };
    filled(land.edge[1], 0.6, -HALF, HALF, Math.max(0.55, 1 / px));
    filled(land.edge[0], 0.85, -HALF, HALF, 0.13);
    const way = sheet(width, height), over = way.getContext('2d');
    layer(over, level, art.way, land.way, veil);
    bands(over, 1.7);
    const across = over.createLinearGradient(X(-HALF), 0, X(HALF), 0); // the way is hollow, so it does not lie there like a carpet: one broad path, since its gates have two to five arches
    for (const [at, dark] of [[0, 0.24], [0.06, 0.08], [0.2, 0], [0.8, 0], [0.94, 0.08], [1, 0.24]]) across.addColorStop(at, `rgb(50 30 30 / ${land.flow ? dark * 0.5 : dark})`);
    over.fillStyle = across;
    over.fillRect(0, 0, width, height);
    ctx.save();
    outline(-HALF, HALF, -0.1);
    ctx.clip();
    ctx.drawImage(way, 0, 0);
    ctx.restore();
    way.width = 0;
    if (px < 3) return { canvas, half, deep, width, height, px, pz };

    const spot = (x, z, w, l, color, turn = 0) => wrapped(z, 2, (at) => { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(X(x), Z(at), Math.max(0.7, w * px), Math.max(0.7, l * pz), turn, 0, TAU); ctx.fill(); });
    // What lies flat on the ground has the ground's tone, and light only on its far side: it is seen from above and behind.
    const quiet = (color, share = 0.5) => mixed(color, land.ground.color, share), lit = (color, share) => `rgb(${channels(color).join(' ')} / ${share})`;
    const tuft = (x, z, size) => wrapped(z, 2, (at) => { // a few blades, dark, their tips in the light
        ctx.lineCap = 'round';
        for (let k = -2; k <= 2; k++) {
            const root = at + k * k * 0.05 * size, tip = at + (0.86 - Math.abs(k) * 0.14) * size; // a round root, or the tuft looks cut off
            const from = [x + k * 0.045 * size, root], bend = [x + k * 0.07 * size, root + 0.35 * size], to = [x + k * 0.17 * size, tip];
            ctx.strokeStyle = lit(land.blade[0], 0.75);
            ctx.lineWidth = 0.055 * px + 0.8;
            ctx.beginPath();
            ctx.moveTo(X(from[0]), Z(from[1]));
            ctx.quadraticCurveTo(X(bend[0]), Z(bend[1]), X(to[0]), Z(to[1]));
            ctx.stroke();
            ctx.strokeStyle = lit(land.blade[1], 0.5);
            ctx.lineWidth = 0.035 * px + 0.5;
            ctx.beginPath();
            ctx.moveTo(X((bend[0] + to[0]) / 2), Z((bend[1] + to[1]) / 2));
            ctx.lineTo(X(to[0]), Z(to[1]));
            ctx.stroke();
        }
    });
    const flower = (x, z, size) => {
        const color = land.dots[Math.floor(random() * land.dots.length)], low = quiet(color);
        for (let k = 0; k < 5; k++) {
            const across = x + Math.cos((k / 5) * TAU) * 0.1 * size, along = z + Math.sin((k / 5) * TAU) * 0.1 * size * SHORT;
            spot(across, along, 0.07 * size, 0.07 * size * SHORT, low);
            spot(across, along + 0.025 * size, 0.045 * size, 0.045 * size * SHORT, lit(color, 0.6));
        }
        spot(x, z, 0.05 * size, 0.05 * size * SHORT, quiet('#fff2b0', 0.35));
    };
    // A brushed edge: short dabs lie over the line, so it is no drawn stroke. base, way: as the outline goes (its left side goes the other way).
    const brushed = (base, way, colors) => {
        ctx.lineCap = 'round';
        for (let z = 0; z < deep; z += 0.3 + 0.5 * random()) {
            const long = 0.35 + 0.8 * random(), off = (random() - 0.5) * 0.16, wide = (0.05 + 0.08 * random()) * px + 0.6, color = colors[Math.floor(random() * colors.length)];
            wrapped(z, 2, (at) => {
                ctx.strokeStyle = color;
                ctx.lineWidth = wide;
                ctx.beginPath();
                ctx.moveTo(X(base + way * wave(at, base) + off), Z(at));
                ctx.lineTo(X(base + way * wave(at + long, base) + off * 0.4), Z(at + long));
                ctx.stroke();
            });
        }
    };
    const rim = [lit(land.blade[0], 0.5), lit(land.edge[0], 0.35), quiet(land.blade[1], 0.6)];
    for (const side of [-1, 1]) brushed(side * HALF, side, rim);

    for (let i = 0; i < deep * (land.flow ? 3.6 : 4); i++) { // pebbles, or ripples on a river
        const x = (random() * 2 - 1) * (HALF - 0.4), z = random() * deep, r = 0.05 + 0.1 * random();
        if (land.flow) { ctx.strokeStyle = 'rgb(255 255 255 / 0.5)'; ctx.lineWidth = Math.max(1, 0.07 * px); wrapped(z, 3, (at) => { ctx.beginPath(); ctx.moveTo(X(x), Z(at)); ctx.quadraticCurveTo(X(x + 0.25), Z(at + 0.8), X(x), Z(at + 1.7)); ctx.stroke(); }); continue; }
        spot(x + 0.03, z - 0.04, r * 1.15, r * 1.15 * SHORT, 'rgb(50 30 30 / 0.22)');
        spot(x, z, r, r * SHORT, i % 3 ? 'rgb(255 250 236 / 0.3)' : 'rgb(120 95 80 / 0.4)');
    }
    if (!land.flow) for (let i = 0; i < deep * 0.7; i++) { // long faint marks along the way, as wheels and the wind of wings leave them: they rush past and show the speed
        const x = (random() * 2 - 1) * (HALF - 0.9), z = random() * deep, long = 2.2 + 3.4 * random(), bend = (random() - 0.5) * 0.5;
        ctx.strokeStyle = random() < 0.45 ? `rgb(255 250 236 / ${land.marks ?? 0.06})` : 'rgb(50 30 30 / 0.08)';
        ctx.lineWidth = Math.max(1, (0.1 + 0.12 * random()) * px);
        ctx.lineCap = 'round';
        wrapped(z, 6, (at) => { ctx.beginPath(); ctx.moveTo(X(x), Z(at)); ctx.quadraticCurveTo(X(x + bend), Z(at + long / 2), X(x + bend * 0.4), Z(at + long)); ctx.stroke(); });
    }
    for (const side of [-1, 1]) for (let z = 0; z < deep; z += 0.5 + 0.6 * random()) { // the rim grows over a little
        const x = side * (HALF + 0.15 + 0.8 * random());
        if (!land.flow || random() < 0.5) tuft(x, z, 0.8 + 0.7 * random());
        else spot(x - side * 0.4, z, 0.12, 0.12 * SHORT, '#e9dfc8');
        if (random() < 0.22) flower(x + side * 0.5, z, 0.65 + 0.3 * random());
    }
    return { canvas, half, deep, width, height, px, pz };
}

const NEAR = 2; // so many of the pictures are the large ones
/**
 * haze: what the far pictures are veiled with, or a promise of it; the near ones are painted without waiting for it. coarse: the two near pictures at half their
 * size, for a flight that has few pixels anyway (6 MB less on the graphics card). -> the pictures of the ground, finest first.
 */
export async function prepareGround(land, haze = land.haze, coarse = false) {
    const sized = coarse ? LEVELS.map((level, i) => (i < NEAR ? { ...level, width: level.width / 2, height: level.height / 2 } : level)) : LEVELS;
    const painted = await Promise.all(land.sheets ? [picture(land.sheets.way), picture(land.sheets.ground)] : []), whole = painted.length && painted.every(Boolean);
    const [ground, way] = whole ? [] : await Promise.all([picture(land.ground.art), picture(land.way.art)]);
    const levels = [];
    for (const [i, level] of sized.entries()) {
        await breather();
        const veil = i >= NEAR ? { haze: await haze, share: i === 2 ? 0.12 : 0.3 } : null;
        levels.push(whole ? layPainted(level, i, sized[0], { way: painted[0], ground: painted[1] }, land.sheets, veil) : paintLevel(level, land, { ground, way }, veil));
    }
    return levels;
}
