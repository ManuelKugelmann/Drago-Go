// A horn, drawn: matt like real horn, bone or slate, worn pale at the tip. It has no lower edge: the skin runs up its first fifth and turns into horn there, between small scales.
import { INK, css, mix, shadow, stroke, trace, way } from './brush.js';

const STEPS = 28;

/** The middle line of a horn and how thick it is. bend: degrees it turns on its way to the tip. blunt: 0 pointed .. 1 round, as on young ones; barrel: 1 thickest above its root. -> [{ x, y, across: [x, y], half }] */
export function spineOf({ at: [x, y], turn, long, wide, bend = 0, blunt = 0, barrel = 0 }) {
    return Array.from({ length: STEPS + 1 }, (_, i) => {
        const t = i / STEPS, [dx, dy] = way(turn + bend * t), one = { x, y, across: [dy, -dx], half: (wide / 2) * (1 - t) ** (0.7 - 0.24 * blunt) * (1 + 0.06 * (1 + 2 * barrel) * Math.sin(Math.PI * Math.min(1, t * 2.4))) };
        x += (dx * long) / STEPS;
        y += (dy * long) / STEPS;
        return one;
    });
}

const at = ({ x, y, across: [ax, ay], half }, side, up = 0) => [x + ax * half * side - ay * up, y + ay * half * side + ax * up];
const along = (spine, side) => spine.map((one) => at(one, side));

// What the surface is like. Every line is a tone of the horn itself, none is white or black.
const GRAINS = {
    /** Grown in rings, like the horns of an ibex: each a low swelling, closer towards the tip. */
    ringed(ctx, spine, { dark, light }, ink) {
        for (let k = 1; k <= 9; k++) {
            const t = 1 - (1 - k / 11) ** 1.25, one = spine[Math.round(t * STEPS)], sag = one.half * 0.5, arch = (up) => { ctx.beginPath(); ctx.moveTo(...at(one, -1.05, up)); ctx.quadraticCurveTo(...at(one, 0, up - 2 * sag), ...at(one, 1.05, up)); };
            arch(0);
            stroke(ctx, css(dark, 0.7), ink * 1.05);
            arch(ink * 0.95);
            stroke(ctx, css(light, 0.4), ink * 0.8);
        }
    },
    /** Split like slate or old ice: a few flat faces. */
    faceted(ctx, spine, { dark, light }, ink) {
        for (const [from, to, colour, alpha] of [[-1.1, -0.4, light, 0.4], [0.4, 1.1, dark, 0.45]]) {
            trace(ctx, [...along(spine, from), ...along(spine, to).toReversed()], true);
            ctx.fillStyle = css(colour, alpha);
            ctx.fill();
        }
        for (const [t, from, to, up] of [[0.28, -1, -0.4, 2], [0.44, -0.4, 0.4, -2], [0.6, 0.4, 1, 1], [0.7, -1, -0.4, 2]]) {
            const i = Math.round(t * STEPS);
            ctx.beginPath();
            ctx.moveTo(...at(spine[i], from));
            ctx.lineTo(...at(spine[i + up], to));
            stroke(ctx, css(dark, 0.55), ink * 0.5);
        }
    },
    /** Fine grooves from the root upwards, like bone or bark. */
    grooved(ctx, spine, { dark }, ink) {
        for (const [side, from, to] of [[-0.55, 0.06, 0.5], [-0.2, 0.02, 0.72], [0.15, 0.1, 0.56], [0.5, 0.03, 0.66], [0.78, 0.12, 0.44]]) {
            trace(ctx, spine.slice(Math.round(from * STEPS), Math.round(to * STEPS)).map((one) => at(one, side)));
            stroke(ctx, css(dark, 0.5), ink * 0.55);
        }
    },
};

const CURLED = 120; // degrees: from here on the tones of a horn go along it, not straight from its root to its tip

function curl(ctx, spine, tones, skin) {
    const all = skin ? [[0, skin], ...tones] : tones;
    for (let i = 0; i < STEPS; i++) {
        const t = (i + 0.5) / STEPS, k = Math.max(1, all.findIndex(([at]) => at >= t)), [[from, a], [to, b]] = [all[k - 1], all[k]], [one, next] = [spine[i], spine[i + 1]];
        ctx.beginPath();
        for (const spot of [at(one, -1.15, i ? -1 : 0), at(one, 1.15, i ? -1 : 0), at(next, 1.15), at(next, -1.15)]) ctx.lineTo(...spot);
        ctx.fillStyle = css(mix(a, b, (t - from) / (to - from)));
        ctx.fill();
    }
}

/** how: { at, turn, long, wide, bend, blunt, barrel, grain, skinned: how far the skin runs up, share of its length, tines: [{ t, turn, long, wide }], hidden: its root is behind the head }. head: place.js. colours: { skin, shade, root, dark, horn, light }. ink: px of the outline. */
export function horn(ctx, how, head, colours, ink) {
    const { grain = 'grooved', hidden = false, tines = [], bend = 0, skinned = 0.17 } = how, { skin, shade, root, dark, horn: mid, light } = colours, spine = spineOf(how), foot = spine[0], tip = spine.at(-1), lean = Math.atan2(foot.across[1], foot.across[0]), half = foot.half;
    const near = Math.min(1, (0.115 * head.wide) / half); // a thick horn does not reach further into the head than others
    if (!hidden) shadow(ctx, head, at(foot, 0.1, -half * 0.3 * near), half * (0.6 + near), half * 0.95 * near, lean, mix(shade, INK, 0.15), 0.3);
    for (const { t, turn, long, wide, bend: own = bend * 0.4 } of tines) { // branches first, the stem lies over their roots
        const one = spine[Math.round(t * STEPS)];
        horn(ctx, { at: [one.x, one.y], turn: how.turn + bend * t + turn, long: long * how.long, wide: wide * how.wide, bend: own, grain, hidden: true }, head, colours, ink);
    }
    // its foot widens into the head like a tree into the ground
    const flare = (side) => [at(foot, side * (1 + 0.75 * near), -half * 0.62 * near), at(foot, side * (1 + 0.3 * near), -half * 0.42 * near), at(foot, side * 1.04, -half * 0.08)], open = hidden ? 0 : 2, left = [...(hidden ? [] : flare(-1)), ...along(spine, -1).slice(open)], right = [...(hidden ? [] : flare(1)), ...along(spine, 1).slice(open)];
    const shape = [...left, ...right.toReversed(), ...(hidden ? [] : [at(foot, 0, -half * 0.8 * near)])];
    ctx.save();
    trace(ctx, shape, true);
    ctx.clip();
    // the tip of a curled horn lies beside its foot: there the tones go straight up from the foot, curl() lays the others over them
    const curled = Math.abs(bend) > CURLED, end = curled ? at(foot, 0, how.long) : [tip.x, tip.y];
    const tone = ctx.createLinearGradient(...at(foot, 0, hidden ? 0 : -half * 0.7 * near), ...end), start = hidden ? 0 : (half * 0.7 * near) / (how.long + half * 0.7 * near);
    if (!hidden) for (const [t, colour, alpha] of [[0, skin, 0], [start * 0.75, skin, 1], [start + 0.05, mix(skin, shade, 0.25), 1]]) tone.addColorStop(t, css(colour, alpha));
    for (const [t, colour] of [[hidden ? 0 : skinned, mix(root, dark, 0.7)], [skinned + 0.19, mid], [0.72, mix(mid, light, 0.55)], [1, light]]) tone.addColorStop(start + (1 - start) * t, css(colour));
    ctx.fillStyle = tone;
    ctx.fill();
    if (curled) curl(ctx, spine, [[hidden ? 0 : skinned, mix(root, dark, 0.7)], [skinned + 0.19, mid], [0.72, mix(mid, light, 0.55)], [1, light]], hidden ? null : mix(skin, shade, 0.25));
    ctx.save();
    if (!hidden) { // what makes it horn begins where the skin ends
        ctx.beginPath();
        for (const [side, share] of [[-2.5, 0.9], [-0.6, 0.7], [0, 1], [0.6, 0.7], [2.5, 0.9], [10, 10], [-10, 10]]) ctx.lineTo(...at(foot, side, share * skinned * how.long));
        ctx.clip();
    }
    GRAINS[grain](ctx, spine, colours, ink);
    // light from the upper left: one soft shade along the other side, a dull shine along this one
    const lit = -foot.across[0] - foot.across[1] > 0 ? 1 : -1;
    for (const [from, colour, alpha] of [[-0.15, dark, 0.24], [-0.55, mix(dark, INK, 0.25), 0.28]]) {
        trace(ctx, [...along(spine, lit * from), ...along(spine, lit * -1.2).toReversed()], true);
        ctx.fillStyle = css(colour, alpha);
        ctx.fill();
    }
    trace(ctx, [...along(spine, lit * 0.72), ...along(spine, lit * 0.45).toReversed()].filter((_, i, all) => i > 4 && i < all.length - 5), true);
    ctx.fillStyle = css(mix(light, [255, 250, 240], 0.3), 0.38);
    ctx.fill();
    ctx.restore();
    ctx.restore();
    const rim = ctx.createLinearGradient(...at(foot, 0, -half * 0.5 * near), ...at(foot, 0, half * 0.35 * near)); // the outline fades into the skin
    rim.addColorStop(0, css(INK, hidden ? 1 : 0));
    rim.addColorStop(0.45, css(mix(INK, shade, hidden ? 0 : 0.3), hidden ? 1 : 0.75));
    rim.addColorStop(1, css(INK));
    trace(ctx, [...left, ...right.toReversed()]);
    stroke(ctx, rim, ink);
    if (!hidden) scales(ctx, foot, half, skinned * how.long, colours, ink);
}

// Small scales where skin turns into horn: the lower ones still skin, the upper ones nearly horn, none in a row.
const SCALES = [[-0.62, 0.02, 0.3], [0.58, 0.05, 0.32], [-0.02, -0.02, 0.34], [-0.34, 0.24, 0.29], [0.28, 0.27, 0.3], [-0.72, 0.36, 0.22], [0.74, 0.4, 0.22], [0, 0.5, 0.25]]; // across, up, size: shares of half its width
function scales(ctx, foot, half, tall, { skin, shade, dark }, ink) {
    const high = tall / half / 0.55;
    for (const [side, up, size] of SCALES.toReversed()) {
        const at_ = (x, y) => at(foot, side + x * size, (up * high + y * size) * half), colour = mix(skin, dark, 0.12 + up * 0.85), tone = ctx.createLinearGradient(...at_(0, 1), ...at_(0, -1));
        ctx.beginPath();
        ctx.moveTo(...at_(-1, 0.45));
        ctx.quadraticCurveTo(...at_(-0.95, -0.75), ...at_(0, -0.95));
        ctx.quadraticCurveTo(...at_(0.95, -0.75), ...at_(1, 0.45));
        tone.addColorStop(0, css(mix(colour, shade, 0.35), 0));
        tone.addColorStop(0.45, css(colour, 0.85));
        tone.addColorStop(1, css(mix(colour, [255, 252, 240], 0.22)));
        ctx.fillStyle = tone;
        ctx.fill();
        stroke(ctx, css(mix(shade, INK, 0.3 + 0.3 * up), 0.5 + 0.3 * up), ink * 0.48);
    }
}
