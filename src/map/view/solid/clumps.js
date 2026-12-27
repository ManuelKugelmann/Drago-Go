// The leaf pads of the trees with a body (three/crowns.js) for the sheet of plants: painted masses of leaves (scripts/cut-leaf-pads.py) with apples or blossoms on
// them. Without colour, because the shader colours every tree in its own; what is redder than blue stays as it is (apples, blossoms). Where the painted ones are
// missing, a pad drawn leaf by leaf: dark ones behind, light ones above where the sun is, single leaves and sprays free against the sky. And the bushes: several heads of different height, no ball.
import { canvasOf } from '../../drawn.js';

/** The heads of a pad, each with leaves of its own: [middle x, y, half its width, height] in shares of the picture. */
const HEADS = [[0.28, 0.6, 0.2, 0.18], [0.68, 0.62, 0.22, 0.17], [0.48, 0.41, 0.25, 0.19], [0.43, 0.71, 0.21, 0.13], [0.75, 0.43, 0.14, 0.13]];
/** From behind to the front: how light, how large the closed middle of a head is, how far out its leaves go, moved up and to the left towards the sun, how many to a head, how long a leaf is. */
const COATS = [
    { grey: 44, core: 0.62, out: 1.16, up: -0.02, many: 74, long: 0.066 }, { grey: 84, core: 0.5, out: 1.06, up: 0.0, many: 64, long: 0.064 },
    { grey: 132, core: 0.3, out: 0.92, up: 0.025, many: 52, long: 0.062 }, { grey: 184, core: 0, out: 0.76, up: 0.05, many: 40, long: 0.058 }, { grey: 224, core: 0, out: 0.54, up: 0.075, many: 17, long: 0.052 }
];
/** Sprays that reach out of the pad: the foot x, y, where to (turn, 0: to the right, down is more), how long, how light. */
const SPRAYS = [[0.2, 0.5, 3.45, 0.17, 84], [0.3, 0.36, 4.1, 0.17, 132], [0.5, 0.27, 4.85, 0.16, 132], [0.68, 0.33, 5.5, 0.17, 132], [0.83, 0.46, 6.15, 0.14, 84], [0.84, 0.64, 0.35, 0.13, 44], [0.62, 0.77, 1.2, 0.15, 44], [0.36, 0.8, 1.85, 0.14, 44], [0.14, 0.66, 2.8, 0.12, 44]];
/** A bush is made of three of its picture, from behind to the front: [left, width, height, mirrored] in shares of a picture 1 wide and WIDE_BUSH high. */
const BUSHES = [[0, 0.56, 0.72, true], [0.42, 0.58, 1, false], [0.16, 0.6, 0.62, false]], WIDE_BUSH = 0.62;
/** Where the apple hangs on each pad. */
const APPLES = [[0.58, 0.6], [0.34, 0.62], [0.47, 0.44]], APPLE_R = 0.1;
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
    const shade = (grey) => { const tone = Math.round(grey + (chance() - 0.5) * 16); return `rgb(${tone} ${tone} ${tone})`; };
    for (const [x, y, turn, long, grey] of SPRAYS) { // a bent twig with leaves in pairs, smaller and smaller
        ctx.fillStyle = shade(grey);
        ctx.beginPath();
        for (let i = 0; i <= 7; i++) {
            const along = (i / 7) * long, bent = turn + (i / 7) * 0.5 * Math.cos(turn), at = [(x + Math.cos(bent) * along) * size, (y + Math.sin(bent) * along) * size];
            for (const side of i === 7 ? [0] : [-1, 1]) leaf(ctx, ...at, bent + side * (0.75 + 0.3 * chance()), 0.056 * (1 - i * 0.05) * size, 0.017 * size);
        }
        ctx.fill();
    }
    for (const { grey, core, out, up, many, long } of COATS) {
        for (const [mx, my, wide, high] of HEADS) {
            const x = (mx - up * 0.7) * size, y = (my - up) * size;
            ctx.fillStyle = shade(grey);
            ctx.beginPath();
            if (core) ctx.ellipse(x, y, wide * core * size, high * core * size, 0, 0, Math.PI * 2, true); // the same way round as the leaves, or they would cut holes
            for (let i = 0; i < many; i++) {
                // close together near the core, fewer and fewer outwards
                const round = ((i + chance() * 0.9) / many) * Math.PI * 2, far = core * 0.9 + (out - core * 0.9) * (core ? chance() ** 1.45 * 0.86 : Math.sqrt(chance()));
                leaf(ctx, x + Math.cos(round) * wide * far * size, y + Math.sin(round) * high * far * size, round + (chance() - 0.5) * 1.5 + 0.45 * Math.cos(round), long * (0.7 + 0.5 * chance()) * size, long * 0.34 * size);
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

/** One apple on a clump of leaves; which: of the pads. */
export function apple(ctx, size, which) {
    const [x, y] = APPLES[which % APPLES.length], r = APPLE_R * size;
    for (const [color, off, part] of [['rgb(60 8 8)', 0, 1.15], ['rgb(214 40 34)', 0, 1], ['rgb(255 150 120)', -0.35, 0.3]]) disc(ctx, color, x * size + off * r, y * size + off * r, r * part);
}

/** Single blossoms between the leaves: five petals, each light with a rose rim, around a yellow middle. */
export function blossoms(ctx, size, which) {
    for (const [left, y, share, turn] of BLOSSOMS) {
        const x = which % 2 ? 1 - left : left;
        const r = share * size, petals = Array.from({ length: 5 }, (_, i) => [x * size + Math.cos(turn + i * 1.2566) * r * 0.62, y * size + Math.sin(turn + i * 1.2566) * r * 0.56]);
        for (const [color, part] of [['rgb(96 52 40)', 0.56], ['rgb(238 184 178)', 0.47], ['rgb(255 240 222)', 0.36]]) for (const [px, py] of petals) disc(ctx, color, px, py, r * part);
        disc(ctx, 'rgb(226 168 56)', x * size, y * size, r * 0.24);
    }
}

/** -> a square canvas with a pad of leaves drawn by code: grey from the dark rim to the lightest leaf. */
export function drawnPad(size) {
    const [canvas, ctx] = canvasOf(size, size);
    pad(ctx, size);
    return canvas;
}

/** picture: a pad of leaves, the one with the number `which` -> it with what hangs on it, in its own colours: add(ctx, size, which). */
export function clumpOf(picture, size, which = 0, add = null) {
    const [canvas, ctx] = canvasOf(size, size);
    ctx.drawImage(picture, 0, 0, size, size);
    add?.(ctx, size, which);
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
