// The well, painted, on one canvas that is drawn anew while somebody turns its crank: the rope winds up on the axle and a full bucket comes out of the shaft, behind the front of its rim. In the caverns it stands without its
// roof. Where the painting is missing it is drawn by code.
import { artPath } from '../art.js';
import { addressIn } from '../kit/snowy.js';
import { letGo, unpacked } from '../unpacked.js';

const WIDE = 333, HIGH = 460; // px of the canvas; the painting fills it (scripts/cut-well.py says where on it things are, shares of its width and height)
/** width by height; mouth, reach: middle of the opening and its half axes; drum: where the rope hangs down from the axle; end: where the axle leaves the right post. */
export const WELL = { shape: WIDE / HIGH, mouth: [0.509, 0.626], reach: [0.373, 0.11], drum: [0.514, 0.352], end: [0.827, 0.355] };
const EAVES = 0.222, POSTS = [[0.207, 0.288], [0.745, 0.827]]; // under the roof; the posts, left and right edge
const BUCKET = 0.3, HANGS = 0.075, ARM = 0.078, GRIP = 0.12;    // the bucket's width; how far under the axle its bail is when it is up; the crank and its handle: shares of the width, the arm of the height
const TURNS = 2;                                                // of the crank for a bucket
const WOOD = '#8a6647', STONE = '#8f918a', ROPE = '#c4a878', IRON = '#6d6a60', INK = '#33251a';

const sheet = (width, height = width) => Object.assign(document.createElement('canvas'), { width, height });
function stroke(ctx, width, colour, points) {
    for (const [wide, style] of [[width + 4, INK], [width, colour]]) {
        Object.assign(ctx, { lineWidth: wide, strokeStyle: style, lineCap: 'round', lineJoin: 'round' });
        ctx.beginPath();
        points.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x * WIDE, y * HIGH));
        ctx.stroke();
    }
}
const ring = (ctx, [x, y], [across, down], fill) => { ctx.beginPath(); ctx.ellipse(x * WIDE, y * HIGH, across * WIDE, down * HIGH, 0, 0, 7); Object.assign(ctx, { fillStyle: fill, strokeStyle: INK, lineWidth: 4 }); ctx.fill(); ctx.stroke(); };
function drawnWell(ctx) {
    const { mouth: [x, y], drum, end } = WELL;
    Object.assign(ctx, { fillStyle: STONE, strokeStyle: INK, lineWidth: 4 });
    ctx.beginPath(); ctx.rect(0.03 * WIDE, y * HIGH, 0.94 * WIDE, 0.24 * HIGH); ctx.fill(); ctx.stroke();
    ring(ctx, [x, y + 0.24], [0.47, 0.12], STONE); ring(ctx, [x, y], [0.47, 0.145], STONE); ring(ctx, [x, y], WELL.reach, '#201d1c');
    for (const [left, right] of POSTS) stroke(ctx, (right - left) * WIDE, WOOD, [[(left + right) / 2, EAVES + 0.03], [(left + right) / 2, 0.57]]);
    stroke(ctx, 18, WOOD, [[POSTS[0][1], drum[1]], [end[0], drum[1]]]);
    stroke(ctx, 26, WOOD, [[0.14, EAVES], [0.51, 0.05], [0.88, EAVES]]);
}
/** Its roof is taken off: the posts end where it began, seen from a little above. */
function unroofed(ctx) {
    ctx.clearRect(0, 0, WIDE, EAVES * HIGH + 6);
    for (const [left, right] of POSTS) ring(ctx, [(left + right) / 2, EAVES + 0.014], [(right - left) / 2 - 0.004, 0.011], '#b08a62');
}
function drawnBucket(full) {
    const canvas = sheet(120), ctx = canvas.getContext('2d');
    Object.assign(ctx, { lineWidth: 4, strokeStyle: INK, fillStyle: WOOD, lineJoin: 'round' });
    ctx.beginPath(); ctx.moveTo(14, 26); ctx.lineTo(28, 114); ctx.lineTo(92, 114); ctx.lineTo(106, 26); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = full ? '#8fc3d8' : '#4d3524';
    ctx.beginPath(); ctx.ellipse(60, 26, 46, 14, 0, 0, 7); ctx.fill(); ctx.stroke();
    return canvas;
}

/**
 * roof: whether it stands under the sky; snow: whether some lies on it.
 * -> { well: a canvas, full: the picture of a full bucket, draw(up): how far the bucket has come, 0: down in the shaft .. 1: at the axle; null: it has been taken off, above(): where it hangs then, share of the canvas, leave() }
 */
export async function wellPictures({ roof = true, snow = false } = {}) {
    const load = async (address) => unpacked(await address).catch(() => null), [painted, water] = await Promise.all([load(addressIn('farm/well', snow && 'roof')), load(artPath('farm/bucket-full'))]);
    const well = sheet(WIDE, HIGH), ctx = well.getContext('2d'), body = sheet(WIDE, HIGH), full = water ?? drawnBucket(true);
    if (painted) body.getContext('2d').drawImage(painted, 0, 0, WIDE, HIGH); else drawnWell(body.getContext('2d'));
    if (!roof) unroofed(body.getContext('2d'));
    letGo(painted);
    const wide = BUCKET * WIDE, high = (wide * (full.height || 1)) / (full.width || 1), { mouth: [x, y], reach, drum, end } = WELL;
    const top = (drum[1] + HANGS) * HIGH, down = (y + reach[1]) * HIGH + 6; // the bucket's upper edge: at the axle, and where the rim hides it

    function draw(up) {
        ctx.clearRect(0, 0, WIDE, HIGH);
        ctx.drawImage(body, 0, 0);
        const at = up ?? 0, edge = down + (top - down) * at;
        ctx.save();
        ctx.beginPath(); // all that is seen over the front of the rim
        ctx.rect(0, 0, WIDE, y * HIGH);
        ctx.ellipse(x * WIDE, y * HIGH, reach[0] * WIDE, reach[1] * HIGH, 0, 0, Math.PI);
        ctx.clip();
        stroke(ctx, 4, ROPE, [[drum[0], drum[1] + 0.02], [drum[0], up === null ? drum[1] + 0.06 : edge / HIGH + 0.03]]);
        if (up !== null) ctx.drawImage(full, drum[0] * WIDE - wide / 2, edge, wide, high);
        ctx.restore();
        const turn = Math.cos(at * TURNS * 2 * Math.PI + 0.5) * ARM; // the axle lies across the picture: its crank is seen going up and down
        stroke(ctx, 8, IRON, [end, [end[0] + 0.03, end[1]], [end[0] + 0.03, end[1] + turn]]);
        stroke(ctx, 13, WOOD, [[end[0] + 0.045, end[1] + turn], [end[0] + GRIP, end[1] + turn]]);
    }
    draw(0);
    return { well, full, draw, above: () => [drum[0], (top + high) / HIGH], leave() { letGo(water); } };
}
