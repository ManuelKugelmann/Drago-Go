// "Obstsalat": draws what sim.js knows. Everything is painted once (fruit.js) and only moved afterwards.
import { DEPTHS, orderOf, placeOf, rowsOf } from './sim.js';
import { juiceOf, LINE, paintBowl, paintFace, paintLabel, paintWhole } from './fruit.js';
import { branchAt, paintBranch } from './branch.js';

const PAD = 1.42;          // half of a fruit's picture, in radii: leaf and tips have room
const FLY = 0.95;          // seconds a good half takes into the bowl
const FALL = 2.6;          // radii a second, a second: how the wrong halves fall
const TRAIL = 0.16;        // seconds the trace of the finger stays
const DROPS = [14, 11, 7, 4], DROP_MOST = 70; // drops of a cut by step of the pace
const SLIDE = 0.6;         // seconds a full bowl takes away and an empty one in
const PILE = [[-0.42, 0.02], [0.36, 0], [-0.05, 0.05], [0.1, -0.1], [-0.3, -0.1], [0.44, -0.08], [-0.12, -0.17], [0.22, -0.18]];
const HUNG = 1.55, LEAFY = 0.9;  // the branch lies so far above the middle of its fruit; so far its leaves reach up and down: radii
const GROUND = [0.8, 0.86, 0.93]; // where on the meadow the shadow of a far, a middle, a near fruit falls
const FONT = (px) => `800 ${px}px system-ui, 'Segoe UI', Roboto, sans-serif`;

const canvasOf = (side) => Object.assign(document.createElement('canvas'), { width: Math.ceil(side), height: Math.ceil(side) });
const smooth = (u) => u * u * (3 - 2 * u), within = (u) => Math.max(0, Math.min(1, u));

export function createScene(canvas) {
    return { canvas, ctx: canvas.getContext('2d'), width: 0, height: 0, ratio: 1, radius: 50, top: 0, trail: [], drops: [], flashes: [], faces: new Map(), branches: new Map(), skins: new Map(), wholes: new Map(), halves: new Map(), art: {}, bowl: null, pile: [], old: null, slid: 9, level: 0 };
}

/** width, height in the game's own px; ratio: device pixels for one of them; top: down to there stand head and sign. */
export function fitScene(scene, { width, height, ratio, top, level }) {
    Object.assign(scene, { width, height, ratio, top, level, radius: Math.max(40, Math.min(width / 6.4, height / 8.2, 84)) });
    scene.canvas.width = Math.round(width * ratio);
    scene.canvas.height = Math.round(height * ratio);
    for (const kept of [scene.faces, scene.branches, scene.skins, scene.wholes, scene.halves]) kept.clear();
    scene.bowlWide = Math.max(62, Math.min(width * 0.23, height * 0.16, 130));
    scene.bowl = ['back', 'front'].map((part) => {
        const px = scene.bowlWide * ratio, picture = canvasOf(px * 2.2), ctx = picture.getContext('2d');
        ctx.setTransform(px, 0, 0, px, px * 1.1, px * 0.4);
        paintBowl(ctx, part, scene.art[`bowl-${part}`]);
        return picture;
    });
}

/** So many pixels across the picture of a fruit is seen at the most. */
export const seenAt = (scene) => Math.ceil(scene.radius * Math.max(...DEPTHS) * scene.ratio * PAD * 2);

/** So many fruits fit side by side. */
export const lanesFor = (width, height) => Math.max(2, Math.min(5, Math.floor(width / (Math.max(40, Math.min(width / 6.4, height / 8.2, 84)) * 2.05))));

const sizeOf = (scene, one) => scene.radius * one.depth;

/** Where a fruit stands in the picture, px. */
export function spotOf(scene, run, one) {
    const { x, up, turn } = one.angle === undefined ? placeOf(run, one) : one, r = sizeOf(scene, one), lowest = scene.height + r * 1.3, highest = scene.top + r * 1.12;
    const side = Math.min(r * 1.06, scene.width / 2); // no fruit is cut off by the edge
    return { x: Math.max(side, Math.min(scene.width - side, x * scene.width)), y: lowest - up * (lowest - highest), r, turn };
}

function picture(scene, r, paint) {
    const px = r * scene.ratio, made = canvasOf(px * PAD * 2), ctx = made.getContext('2d');
    ctx.setTransform(px, 0, 0, px, px * PAD, px * PAD);
    paint(ctx, px);
    return made;
}

const faceOf = (scene, one, r, guest = true) => {
    const right = one.item.right, key = `${one.kind}${right || `rotten${guest}`}${one.depth}`;
    if (!scene.faces.has(key)) scene.faces.set(key, picture(scene, r, (ctx) => paintFace(ctx, one.kind, right, guest, scene.art[`${one.kind}-cut`])));
    return scene.faces.get(key);
};
const wholeOf = (scene, one, r) => {
    const key = `${one.kind}${one.depth}`;
    if (!scene.skins.has(key)) scene.skins.set(key, picture(scene, r, (ctx) => paintWhole(ctx, one.kind, scene.art[one.kind])));
    if (!scene.wholes.has(one.id)) scene.wholes.set(one.id, picture(scene, r, (ctx, px) => { ctx.drawImage(scene.skins.get(key), -PAD, -PAD, PAD * 2, PAD * 2); paintLabel(ctx, one.item.text, FONT, px); }));
    return scene.wholes.get(one.id);
};

/** The two halves of the whole picture with the cut lying level: [above it, below it]. */
function halvesOf(scene, half, r) {
    if (!scene.halves.has(half.id)) {
        const whole = wholeOf(scene, half, r), side = whole.width;
        scene.halves.set(half.id, [-1, 1].map((way) => {
            const made = canvasOf(side), ctx = made.getContext('2d');
            ctx.beginPath();
            ctx.rect(0, way < 0 ? 0 : side / 2, side, side / 2);
            ctx.clip();
            ctx.translate(side / 2, side / 2);
            ctx.rotate(half.turn - half.angle);
            ctx.drawImage(whole, -side / 2, -side / 2);
            return made;
        }));
        scene.wholes.delete(half.id);
    }
    return scene.halves.get(half.id);
}

/** Paints ahead of time: a fruit cut open for the first time would else stop the picture for a moment. */
export function warm(scene, run) {
    for (const one of run.fruit) { const r = sizeOf(scene, one); wholeOf(scene, one, r); faceOf(scene, one, r); faceOf(scene, one, r, false); }
}

/** A cut happened: juice, and the light of the blade. */
export function splash(scene, run, id) {
    const half = run.halves.find((one) => one.id === id);
    if (!half) return;
    const { x, y, r } = spotOf(scene, run, half), color = juiceOf(half.kind, half.right);
    scene.flashes.push({ x, y, r, angle: half.angle, age: 0 });
    for (let i = 0; i < DROPS[scene.level] && scene.drops.length < DROP_MOST; i++) {
        const turn = half.angle + (i % 2 ? 1 : -1) * (0.5 + run.random() * 1.9), fast = r * (1.4 + run.random() * 3.4);
        scene.drops.push({ x, y, vx: Math.cos(turn) * fast, vy: Math.sin(turn) * fast - r * 1.2, r: r * (0.035 + run.random() * 0.075), color, age: 0, life: 0.5 + run.random() * 0.5 });
    }
}

/** The next order: the bowl goes with what is in it, an empty one comes. */
export function nextBowl(scene) {
    scene.old = scene.pile;
    scene.pile = [];
    scene.slid = 0;
}

export function trace(scene, x, y, anew) { if (anew) scene.trail.length = 0; scene.trail.push({ x, y, age: 0 }); }

const bowlAt = (scene) => ({ x: scene.width / 2, y: scene.height - scene.bowlWide * 0.6 });

function drawHalves(ctx, scene, run, half) {
    const at = spotOf(scene, run, half), { r } = at, age = run.time - half.born, pictures = halvesOf(scene, half, r), side = PAD * 2 * r;
    const open = Math.sin(smooth(within(age / 0.42)) * 1.25), away = [Math.sin(half.angle), -Math.cos(half.angle)]; // square to the cut
    pictures.forEach((outside, i) => {
        const way = i ? -1 : 1, apart = r * (run.calm ? 0.3 : 0.5) * smooth(within(age / 0.5));
        let x = at.x + away[0] * way * apart, y = at.y + away[1] * way * apart, size = 1, turn = half.angle, fade = 1;
        if (run.calm) fade = 1 - smooth(within((age - 1) / 1.1));
        else if (half.right) {
            const u = within((age - 0.12 - i * 0.1) / FLY), to = bowlAt(scene), go = smooth(u);
            if (u >= 1) { if (!half[i]) { half[i] = true; scene.pile.push({ kind: half.kind, item: half.item, depth: half.depth, turn: half.angle + i }); } return; }
            x += (to.x + (i ? 0.3 : -0.3) * scene.bowlWide - x) * go;
            y += (to.y - y) * go - Math.sin(u * Math.PI) * r * 0.9;
            size = 1 - 0.5 * go;
            turn += way * half.way * 1.6 * u;
        } else { y += r * FALL * age * age * 1.6 - r * 0.7 * age; x += way * r * 0.5 * age; turn += way * half.way * age * 1.5; }
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(x, y);
        ctx.rotate(turn);
        ctx.scale(size, size);
        ctx.drawImage(outside, -side / 2, -side / 2, side, side);
        ctx.scale(1, Math.max(0.02, open)); // the cut turns to the child: a round thing seen at a slant
        ctx.rotate(half.turn - half.angle);
        ctx.drawImage(faceOf(scene, half, r, i === 1), -side / 2, -side / 2, side, side);
        ctx.restore();
    });
}

function drawBowl(ctx, scene, pile, dx) {
    const { x, y } = bowlAt(scene), w = scene.bowlWide, side = w * 2.2, small = scene.radius * 0.5, [back, front] = scene.bowl;
    ctx.fillStyle = 'rgb(28 38 24 / 0.28)';
    ctx.beginPath(); ctx.ellipse(x + dx + w * 0.12, y + w * 0.58, w * 0.8, w * 0.14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(back, x + dx - side / 2, y - w * 0.4, side, side);
    pile.slice(0, PILE.length).forEach((piece, i) => {
        const [px, py] = PILE[i], face = faceOf(scene, piece, scene.radius * piece.depth), wide = small * PAD * 2;
        ctx.save();
        ctx.translate(x + dx + px * w, y + py * w);
        ctx.scale(1, 0.72);
        ctx.rotate(piece.turn);
        ctx.drawImage(face, -wide / 2, -wide / 2, wide, wide);
        ctx.restore();
    });
    ctx.drawImage(front, x + dx - side / 2, y - w * 0.4, side, side);
}

// In calm mode the fruit hangs on branches that reach in from both sides: every other one from the left.
const rootOf = (row) => (row % 2 ? 'left' : 'right');
const heightsOf = (scene, run) => rowsOf(run).map((peak) => spotOf(scene, run, { x: 0.5, peak, depth: 1 }).y);
function branchOf(scene, root) {
    if (!scene.branches.has(root)) {
        const px = scene.radius * scene.ratio, made = canvasOf(px * LEAFY * 2), ctx = made.getContext('2d');
        made.width = Math.ceil(scene.width * scene.ratio);
        ctx.setTransform(px, 0, 0, px, 0, px * LEAFY);
        paintBranch(ctx, scene.width / scene.radius, root);
        scene.branches.set(root, made);
    }
    return scene.branches.get(root);
}
function drawBranches(ctx, scene, run) {
    const { radius, width } = scene, hung = [...run.fruit, ...run.halves].map((one) => spotOf(scene, run, one));
    ctx.lineCap = 'round';
    heightsOf(scene, run).forEach((middle, row) => {
        const y = middle - radius * HUNG, root = rootOf(row);
        for (const one of hung) if (Math.abs(one.y - middle) < 1) for (const [color, wide] of [[LINE.colour, 0.11], ['#8a6844', 0.06]]) {
            ctx.strokeStyle = color;
            ctx.lineWidth = wide * radius;
            ctx.beginPath(); ctx.moveTo(one.x, y + branchAt(one.x / width, root).y * radius); ctx.lineTo(one.x, middle - radius * 1.08); ctx.stroke();
        }
        ctx.drawImage(branchOf(scene, root), 0, y - radius * LEAFY, width, radius * LEAFY * 2);
    });
}

/** In calm mode: the room between the fruit of the first branch and the second one, on which the dragon stands at a share of the width -> { top, bottom }, px. */
export function roomOn(scene, run, share) {
    const [first, second] = heightsOf(scene, run), { y, half } = branchAt(share, rootOf(1));
    return { top: first + scene.radius * 1.05, bottom: second + scene.radius * (y - half * 0.7 - HUNG) };
}

function drawTrail(ctx, scene, dt) {
    for (const point of scene.trail) point.age += dt;
    scene.trail = scene.trail.filter((point) => point.age < TRAIL);
    const line = scene.trail;
    if (line.length < 2) return;
    const wide = (point, i) => scene.radius * 0.13 * (1 - point.age / TRAIL) * Math.min(1, i / 2), left = [], right = [];
    line.forEach((point, i) => {
        const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], long = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = wide(point, i), nx = -(b.y - a.y) / long, ny = (b.x - a.x) / long;
        left.push([point.x + nx * w, point.y + ny * w]);
        right.unshift([point.x - nx * w, point.y - ny * w]);
    });
    ctx.fillStyle = 'rgb(255 250 226 / 0.88)';
    ctx.beginPath();
    for (const [x, y] of [...left, ...right]) ctx.lineTo(x, y);
    ctx.fill();
}

/** One picture. dt: seconds since the one before. */
export function drawScene(scene, run, dt) {
    const { ctx, width, height, ratio } = scene;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const far = [...run.fruit].sort((a, b) => a.depth - b.depth);
    if (run.calm) drawBranches(ctx, scene, run);
    else for (const one of far) { // the shadow on the meadow: small and faint while the fruit is high
        const { x, up } = placeOf(run, one), r = sizeOf(scene, one), low = 1 - up * 0.45;
        ctx.fillStyle = `rgb(28 48 24 / ${0.2 * low})`;
        ctx.beginPath(); ctx.ellipse(x * width + r * 0.5 * up, height * GROUND[DEPTHS.indexOf(one.depth)], r * 0.8 * low, r * 0.17 * low, 0, 0, Math.PI * 2); ctx.fill();
    }
    for (const one of far) {
        const { x, y, r, turn } = spotOf(scene, run, one), side = PAD * 2 * r;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(turn);
        ctx.drawImage(wholeOf(scene, one, r), -side / 2, -side / 2, side, side);
        ctx.restore();
    }
    if (!run.calm) {
        scene.slid += dt;
        const u = smooth(within(scene.slid / SLIDE)), way = width / 2 + scene.bowlWide * 1.3;
        if (scene.old && u < 1) drawBowl(ctx, scene, scene.old, -way * u);
        drawBowl(ctx, scene, scene.pile, scene.old ? way * (1 - u) : 0);
    }
    for (const half of run.halves) drawHalves(ctx, scene, run, half);
    for (const drop of scene.drops) {
        drop.age += dt;
        drop.x += drop.vx * dt;
        drop.y += (drop.vy += scene.radius * 9 * dt) * dt;
        ctx.globalAlpha = 1 - smooth(within(drop.age / drop.life));
        ctx.fillStyle = drop.color;
        ctx.beginPath(); ctx.arc(drop.x, drop.y, drop.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    scene.drops = scene.drops.filter((drop) => drop.age < drop.life);
    for (const flash of scene.flashes) {
        flash.age += dt;
        const u = within(flash.age / 0.2), long = flash.r * (1.3 + u);
        ctx.save();
        ctx.translate(flash.x, flash.y);
        ctx.rotate(flash.angle);
        ctx.fillStyle = `rgb(255 252 236 / ${0.9 * (1 - u)})`;
        ctx.beginPath(); ctx.moveTo(-long, 0); ctx.quadraticCurveTo(0, -flash.r * 0.07, long, 0); ctx.quadraticCurveTo(0, flash.r * 0.07, -long, 0); ctx.fill();
        ctx.restore();
    }
    scene.flashes = scene.flashes.filter((flash) => flash.age < 0.2);
    drawTrail(ctx, scene, dt);
    const known = new Set([...run.fruit, ...run.halves].map((one) => one.id));
    for (const kept of [scene.wholes, scene.halves]) for (const id of kept.keys()) if (!known.has(id)) kept.delete(id);
}

/** What stands in sight, for who cannot see the picture: the fruit from left to right. */
export const inSight = (run) => run.fruit.filter((one) => placeOf(run, one).up > 0.2).sort((a, b) => placeOf(run, a).x - placeOf(run, b).x);
export const signOf = (run) => orderOf(run).sign;
