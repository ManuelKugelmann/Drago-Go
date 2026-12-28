// Puts the course on the screen as seen from behind the dragon: real heights and bends, projected piece by piece.
// From near to far every piece is laid down in rows, each a strip of the painted ground; what lies behind a hill is
// never drawn, and what stands there is cut at the top of the hill.
import { SEGMENT, heightAt, curveAt } from './track.js';
import { fitting } from './art.js';

export const BEHIND = 5.4;     // metres from the eye to the dragon
const EYE = 5.1;      // metres from the ground to the eye
const FOLLOW = 0.42;         // share of the dragon's way to the side that the eye goes along
const WINGS = 2.4;           // metres from the middle of the dragon to the tip of a wing, and a little air: so much of it always stays in the picture
export const PIECES = 70;
export const NEAREST = 2.1;
const SEEN = PIECES * SEGMENT;
const REPEATS = 96; // metres: after so many every picture of the ground (ground.js) begins anew
export const MELT = 0.72; // from this share of its width on, a picture of the ground melts into the next coarser one
export const HAZE = { from: 42, over: 190, most: 0.8 }; // metres from the eye, metres until it would be all haze, and its largest share
/** Towards the child the ground grows deeper and cooler, as the hill of the title picture does: within so many metres of the eye, and what its colour is multiplied by at the nearest. */
export const SHADE = { within: 26, tone: [0.84, 0.88, 0.95] };
/** How much of that shade lies on the ground so far from the eye, 0..1. */
export const shadeAt = (d) => Math.min(1, Math.max(0, (SHADE.within - d) / (SHADE.within - NEAREST)));
export const FLOATS = 5; // numbers per corner in bandOf()

export function createView() {
    return {
        width: 1, height: 1, ratio: 1, horizon: 1, focus: 1, row: 2,
        eyeX: 0, eyeY: EYE, eyeZ: -BEHIND, off: 0, turned: 0, skyline: 0,
        depth: new Float32Array(PIECES + 1), across: new Float32Array(PIECES + 1), y: new Float32Array(PIECES + 1), ground: new Float32Array(PIECES + 1), clip: new Float32Array(PIECES + 1),
        spot: { x: 0, y: 0, scale: 0, depth: 0, clip: 0 }, // the answer of project(), used again and again
    };
}

/** Moves the eye along behind the dragon. */
export function follow(view, run, dt) {
    const { track } = run;
    view.eyeZ = run.z - BEHIND;
    const room = Math.max(0, (view.width / 2 / view.focus) * BEHIND - WINGS); // so far beside the eye it may be
    view.eyeX = Math.max(run.x - room, Math.min(run.x + room, run.x * FOLLOW));
    const goal = heightAt(track, run.z - BEHIND * 0.4) + EYE;
    view.eyeY = dt ? view.eyeY + (goal - view.eyeY) * Math.min(1, 9 * dt) : goal;
    view.turned += curveAt(track, run.z) * run.speed * dt * view.focus;
}

/** Works out where every piece of the way lies on the screen (css px). */
export function layOut(view, track) {
    const { depth, across, y, ground, focus, horizon, eyeZ, eyeY } = view;
    const base = Math.floor(eyeZ / SEGMENT);
    view.off = eyeZ - base * SEGMENT;
    let side = 0, slope = 0, before = 0;
    view.skyline = Infinity; // the highest line the ground reaches
    for (let i = 0; i <= PIECES; i++) {
        const d = i * SEGMENT - view.off;
        if (i) { const bend = curveAt(track, (base + i - 0.5) * SEGMENT), long = d - before; side += slope * long + (bend * long * long) / 2; slope += bend * long; }
        before = Math.max(0, d);
        depth[i] = d;
        across[i] = side;
        ground[i] = heightAt(track, (base + i) * SEGMENT);
        y[i] = d > 0.1 ? horizon + (focus * (eyeY - ground[i])) / d : Infinity;
        view.skyline = Math.min(view.skyline, y[i]);
    }
}

/** How far along the way the eye sees: what lies farther can be shown there, at the end of the way. */
export const farthest = (view) => view.eyeZ + SEEN - SEGMENT - view.off - 0.5;

/** Where a point of the land lies on the screen: z along the way, x from its middle. -> view.spot, or null when out of sight. */
export function project(view, z, x) {
    const d = z - view.eyeZ;
    if (d < NEAREST || d >= SEEN - SEGMENT - view.off) return null;
    const i = Math.floor((d + view.off) / SEGMENT), t = (d - view.depth[i]) / SEGMENT;
    const { spot } = view;
    spot.depth = d;
    spot.scale = view.focus / d;
    spot.x = view.width / 2 + (x + view.across[i] + (view.across[i + 1] - view.across[i]) * t - view.eyeX) * spot.scale;
    spot.y = view.horizon + (view.eyeY - (view.ground[i] + (view.ground[i + 1] - view.ground[i]) * t)) * spot.scale;
    spot.clip = view.clip[i];
    return spot;
}

/**
 * The ground as one band of pieces for the graphics card, from far to near: what is nearer is painted over what it hides.
 * Fills band with two corners per piece, at the left and the right edge of the picture: x, y (css px), metres from the middle of the way, metres along it (counted from a place all pictures of the ground agree on), metres from the eye. -> how many corners
 */
export function bandOf(view, band) {
    const { width, horizon, focus, eyeX, eyeY, eyeZ, depth, across, ground } = view, start = eyeZ - Math.floor(eyeZ / REPEATS) * REPEATS;
    let at = 0;
    const corners = (d, middle, height) => {
        const y = horizon + (focus * (eyeY - height)) / d, reach = ((width / 2) * d) / focus;
        for (const side of [-1, 1]) { band[at++] = side < 0 ? 0 : width; band[at++] = y; band[at++] = eyeX - middle + side * reach; band[at++] = start + d; band[at++] = d; }
    };
    let i = PIECES;
    for (; i >= 0 && depth[i] > NEAREST; i--) corners(depth[i], across[i], ground[i]);
    if (i >= 0) { const t = (NEAREST - depth[i]) / (depth[i + 1] - depth[i]), on = (list) => list[i] + (list[i + 1] - list[i]) * t; corners(NEAREST, on(across), on(ground)); }
    return at / FLOATS;
}

/** Where a hill hides what stands behind it, for every piece: drawGround() finds it by itself. */
export function hide({ height, y, clip }) {
    let top = height;
    for (let i = 0; i < PIECES; i++) { clip[i] = top; top = Math.min(top, y[i + 1]); }
    clip[PIECES] = top;
}

function strip(ctx, level, left, wide, z, long, top, width, row) {
    const deep = Math.min(6, Math.max(0.6, long * level.pz)), along = z / level.deep;
    const sy = Math.min(level.height - deep, Math.max(0, (1 - (along - Math.floor(along))) * level.height - deep / 2));
    ctx.drawImage(level.canvas, (left + level.half) * level.px, sy, wide * level.px, deep, 0, top, width, row);
}

const SHADE_COLOR = `rgb(${SHADE.tone.map((share) => Math.round(share * 255)).join(' ')})`;

/** Lays down the ground, near to far. Works in device pixels. */
export function drawGround(ctx, view, levels, haze) {
    const { ratio, focus, eyeX, eyeZ, depth, across, y, clip } = view;
    const width = view.width * ratio, half = view.width / 2;
    let top = Math.round(view.height * ratio);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = haze;
    for (let i = 0; i < PIECES; i++) {
        clip[i] = top / ratio;
        const far = depth[i + 1];
        if (far <= NEAREST) continue;
        const from = Math.max(depth[i], NEAREST), start = (from - depth[i]) / SEGMENT;
        const height0 = view.ground[i] + (view.ground[i + 1] - view.ground[i]) * start;
        const y0 = (view.horizon + (focus * (view.eyeY - height0)) / from) * ratio, y1 = y[i + 1] * ratio;
        if (y1 >= top || y0 <= y1) continue;
        const inv0 = 1 / from, change = (1 / far - inv0) / (y0 - y1);
        const x0 = across[i] + (across[i + 1] - across[i]) * start, lean = (across[i + 1] - x0) / (far - from);
        // under the eye the rows may be taller: there the way runs nearly straight at the child
        const row = view.row * (from > 14 ? 1 : from > 7 ? 1.5 : 2);
        while (top > y1) {
            const at = top - row / 2, d = 1 / (inv0 + (y0 - Math.max(at, y1)) * change);
            const reach = (half * d) / focus, left = eyeX - x0 - lean * (d - from) - reach, most = Math.max(Math.abs(left), Math.abs(left + 2 * reach));
            let k = 0;
            while (k < levels.length - 1 && most > levels[k].half) k++;
            const long = d * d * -change * row; // metres of way in this row
            strip(ctx, levels[k], left, 2 * reach, eyeZ + d, long, top - row, width, row);
            const over = (most / levels[k].half - MELT) / (1 - MELT);
            if (over > 0 && k < levels.length - 1) { ctx.globalAlpha = over; strip(ctx, levels[k + 1], left, 2 * reach, eyeZ + d, long, top - row, width, row); ctx.globalAlpha = 1; }
            if (d > HAZE.from) { ctx.globalAlpha = Math.min(HAZE.most, (d - HAZE.from) / HAZE.over); ctx.fillRect(0, top - row, width, row); ctx.globalAlpha = 1; }
            else if (d < SHADE.within) { // multiplied in at a share: the colour times what lies between 1 and the tone
                ctx.globalAlpha = shadeAt(d); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = SHADE_COLOR;
                ctx.fillRect(0, top - row, width, row);
                ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = haze;
            }
            top -= row;
        }
    }
    clip[PIECES] = top / ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

const FADES = { until: SEEN - 8, over: 34 }; // metres from the eye at which a standing picture is gone, and over how many it goes

/** A picture standing on the ground at the projected spot, cut off where a hill hides its foot. shown: so much of it, 0..1 (cover.js); until: metres from the eye at which it is gone. */
export function drawStanding(ctx, view, spot, sizes, wide, flip, shown = 1, until = FADES.until) {
    const side = wide * spot.scale, left = spot.x - side / 2;
    if (left > view.width || left + side < 0 || spot.depth >= until) return;
    const image = fitting(sizes, side * view.ratio), high = (side * image.height) / image.width;
    const foot = spot.y + side * 0.03, top = foot - high, seen = Math.min(1, (spot.clip - top) / high);
    if (seen <= 0) return;
    ctx.globalAlpha = shown * Math.min(1, (until - spot.depth) / Math.min(FADES.over, until / 3), (spot.depth - NEAREST + 0.4) / 1.2);
    if (flip) { ctx.save(); ctx.translate(spot.x * 2, 0); ctx.scale(-1, 1); }
    ctx.drawImage(image, 0, 0, image.width, image.height * seen, left, top, side, high * seen);
    if (flip) ctx.restore();
    ctx.globalAlpha = 1;
}
