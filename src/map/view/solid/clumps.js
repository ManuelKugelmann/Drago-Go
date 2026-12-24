// The leaf pads of the trees with a body (three/crowns.js) for the sheet of plants, painted leaf by leaf as in the painted trees: dark ones behind, light ones
// above where the sun is, pointed leaves all round the rim. Without colour, because the shader colours every tree in its own; what is redder than
// blue stays as it is (apples, blossoms). And the bushes: several heads of different height, no ball.
import { canvasOf } from '../../drawn.js';

/** The heads of a pad, each with leaves of its own: [middle x, y, half its width, height] in shares of the picture. */
const HEADS = [[0.28, 0.6, 0.2, 0.18], [0.68, 0.62, 0.22, 0.17], [0.48, 0.41, 0.25, 0.19], [0.43, 0.71, 0.21, 0.13], [0.75, 0.43, 0.14, 0.13]];
/** From behind to the front: how light, how far out from the middle of its head, moved up and to the left towards the sun, how many to a head, how long a leaf is; loose: single leaves that lie on the others. */
const COATS = [
    { grey: 44, out: 1.06, up: -0.02, many: 40, long: 0.085 }, { grey: 84, out: 0.94, up: 0.0, many: 40, long: 0.08 },
    { grey: 132, out: 0.76, up: 0.03, many: 34, long: 0.075 }, { grey: 184, out: 0.6, up: 0.055, many: 30, long: 0.07, loose: true }, { grey: 224, out: 0.42, up: 0.08, many: 13, long: 0.06, loose: true }
];
/** A bush is made of three of its picture, from behind to the front: [left, width, height, mirrored] in shares of a picture 1 wide and WIDE_BUSH high. */
const BUSHES = [[0, 0.56, 0.72, true], [0.42, 0.58, 1, false], [0.16, 0.6, 0.62, false]], WIDE_BUSH = 0.62;
const APPLE = { x: 0.58, y: 0.6, r: 0.1 };
/** The blossoms on a clump: x, y, radius as shares of it, and how far each is turned. */
const BLOSSOMS = [[0.34, 0.27, 0.062, 0], [0.47, 0.22, 0.05, 1], [0.66, 0.33, 0.066, 2], [0.22, 0.47, 0.056, 3], [0.46, 0.46, 0.068, 4], [0.77, 0.52, 0.056, 5], [0.35, 0.64, 0.06, 6], [0.6, 0.66, 0.05, 7]];

/** One pointed leaf from its foot at x, y. */
function leaf(ctx, x, y, turn, long, wide) {
    const [dx, dy] = [Math.cos(turn), Math.sin(turn)], bow = (along, aside) => [x + dx * along * long - dy * aside * wide, y + dy * along * long + dx * aside * wide];
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(...bow(0.42, 1), ...bow(1, 0));
    ctx.quadraticCurveTo(...bow(0.42, -1), x, y);
}

function pad(ctx, size) {
    let step = 0;
    const chance = () => { step = (step * 16807 + 11) % 2147483647; return step / 2147483647; }; // the same leaves on every device
    for (const { grey, out, up, many, long, loose } of COATS) {
        for (const [mx, my, wide, high] of HEADS) {
            const x = (mx - up * 0.7) * size, y = (my - up) * size, tone = Math.round(grey + (chance() - 0.5) * 16);
            ctx.fillStyle = `rgb(${tone} ${tone} ${tone})`;
            ctx.beginPath();
            if (!loose) ctx.ellipse(x, y, wide * out * 0.84 * size, high * out * 0.84 * size, 0, 0, Math.PI * 2, true); // the same way round as the leaves, or they would cut holes
            for (let i = 0; i < many; i++) {
                const round = ((i + chance() * 0.8) / many) * Math.PI * 2, far = out * (loose ? 0.15 + 0.8 * chance() : 0.72 + 0.2 * chance());
                leaf(ctx, x + Math.cos(round) * wide * far * size, y + Math.sin(round) * high * far * size, round + (chance() - 0.5) * 1.3 + 0.45 * Math.cos(round), long * (0.7 + 0.5 * chance()) * size, long * 0.34 * size);
            }
            ctx.fill();
        }
    }
}

/** Takes the colour out of what is painted: the shader gives every tree its own. */
export function grey(ctx, size, gain) {
    const picture = ctx.getImageData(0, 0, size, size), { data } = picture;
    const red = Math.round(0.35 * gain * 256), green = Math.round(0.6 * gain * 256), blue = Math.round(0.05 * gain * 256); // whole numbers are quicker
    for (let i = 0; i < data.length; i += 4) if (data[i + 3]) data[i] = data[i + 1] = data[i + 2] = (data[i] * red + data[i + 1] * green + data[i + 2] * blue + 128) >> 8;
    ctx.putImageData(picture, 0, 0);
}

function disc(ctx, color, x, y, r) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
}

/** One apple on a clump of leaves. */
export function apple(ctx, size) {
    const r = APPLE.r * size;
    for (const [color, off, part] of [['rgb(60 8 8)', 0, 1.15], ['rgb(214 40 34)', 0, 1], ['rgb(255 150 120)', -0.35, 0.3]]) disc(ctx, color, APPLE.x * size + off * r, APPLE.y * size + off * r, r * part);
}

/** Single blossoms between the leaves: five petals, each light with a rose rim, around a yellow middle. */
export function blossoms(ctx, size) {
    for (const [x, y, share, turn] of BLOSSOMS) {
        const r = share * size, petals = Array.from({ length: 5 }, (_, i) => [x * size + Math.cos(turn + i * 1.2566) * r * 0.62, y * size + Math.sin(turn + i * 1.2566) * r * 0.56]);
        for (const [color, part] of [['rgb(96 52 40)', 0.56], ['rgb(238 184 178)', 0.47], ['rgb(255 240 222)', 0.36]]) for (const [px, py] of petals) disc(ctx, color, px, py, r * part);
        disc(ctx, 'rgb(226 168 56)', x * size, y * size, r * 0.24);
    }
}

/** -> a square canvas with one pad of leaves: grey from the dark rim to the lightest leaf. add(ctx, size): what hangs on it, in its own colours. */
export function clumpOf(size, add = null) {
    const [canvas, ctx] = canvasOf(size, size);
    pad(ctx, size);
    add?.(ctx, size);
    return canvas;
}

/** picture: a painted bush -> a wider one with several heads. */
export function thicketOf(picture, size) {
    const high = size * WIDE_BUSH, [canvas, ctx] = canvasOf(size, Math.ceil(high));
    for (const [left, width, height, turned] of BUSHES) {
        ctx.setTransform(turned ? -1 : 1, 0, 0, 1, turned ? (left * 2 + width) * size : 0, 0);
        ctx.drawImage(picture, left * size, high * (1 - height), width * size, high * height);
    }
    return canvas;
}
