// A horn, drawn: matt like real horn, bone or slate, dark where it leaves the skin and worn pale at the tip. The skin rises a little round its root.
import { INK, css, mix, shadow, stroke, trace, way } from './brush.js';

const STEPS = 28;

/** The middle line of a horn and how thick it is. bend: degrees it turns on its way to the tip. -> [{ x, y, across: [x, y], half }] */
export function spineOf({ at: [x, y], turn, long, wide, bend = 0 }) {
    return Array.from({ length: STEPS + 1 }, (_, i) => {
        const t = i / STEPS, [dx, dy] = way(turn + bend * t), one = { x, y, across: [dy, -dx], half: (wide / 2) * (1 - t) ** 0.7 * (1 + 0.06 * Math.sin(Math.PI * Math.min(1, t * 2.4))) };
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

/** how: { at, turn, long, wide, bend, grain, tines: [{ t, turn, long, wide }], hidden: its root is behind the head }. head: place.js. colours: { skin, shade, root, dark, horn, light }. ink: px of the outline. */
export function horn(ctx, how, head, colours, ink) {
    const { grain = 'grooved', hidden = false, tines = [], bend = 0 } = how, { skin, shade, root, dark, horn: mid, light } = colours, spine = spineOf(how), foot = spine[0], tip = spine.at(-1), lean = Math.atan2(foot.across[1], foot.across[0]), half = foot.half;
    if (!hidden) shadow(ctx, head, at(foot, 0.15, -half * 0.3), half * 1.9, half * 1.25, lean, mix(shade, INK, 0.25), 0.55);
    for (const { t, turn, long, wide, bend: own = bend * 0.4 } of tines) { // branches first, the stem lies over their roots
        const one = spine[Math.round(t * STEPS)];
        horn(ctx, { at: [one.x, one.y], turn: how.turn + bend * t + turn, long: long * how.long, wide: wide * how.wide, bend: own, grain, hidden: true }, head, colours, ink);
    }
    const base = hidden ? [] : [at(foot, 0.86, -half * 0.3), at(foot, 0.45, -half * 0.52), at(foot, -0.45, -half * 0.52), at(foot, -0.86, -half * 0.3)], shape = [...along(spine, -1), ...along(spine, 1).toReversed(), ...base];
    ctx.save();
    trace(ctx, shape, true);
    ctx.clip();
    const tone = ctx.createLinearGradient(...at(foot, 0, -half * 0.5), tip.x, tip.y);
    for (const [t, colour] of [[0, root], [0.13, mix(root, dark, 0.7)], [0.34, mid], [0.72, mix(mid, light, 0.55)], [1, light]]) tone.addColorStop(t, css(colour));
    ctx.fillStyle = tone;
    ctx.fill();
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
    trace(ctx, [...along(spine, -1), ...along(spine, 1).toReversed()]);
    stroke(ctx, css(INK), ink);
    if (hidden) return;
    // the skin rises round the root: a roll, light above, its own shade below, running out into the head on both sides
    const roll = [-1.5, -1.12, -0.6, 0, 0.6, 1.12, 1.5].map((side) => [side, 0.18 - 0.62 * Math.sqrt(Math.max(0, 1 - (side / 1.45) ** 2))]), upper = roll.map(([side, up]) => at(foot, side, up * half)), lower = roll.map(([side, up]) => at(foot, side, up * half - half * 0.42 * Math.max(0, 1 - (side / 1.5) ** 2)));
    trace(ctx, [...upper, ...lower.toReversed()], true);
    const lift = ctx.createLinearGradient(...at(foot, 0, -half * 0.4), ...at(foot, 0, -half * 0.95));
    lift.addColorStop(0, css(mix(skin, [255, 252, 240], 0.22)));
    lift.addColorStop(0.55, css(skin));
    lift.addColorStop(1, css(mix(skin, shade, 0.55)));
    ctx.fillStyle = lift;
    ctx.fill();
    trace(ctx, upper.slice(1, -1));
    stroke(ctx, css(mix(INK, root, 0.25)), ink * 0.8);
    trace(ctx, lower.slice(2, -2));
    stroke(ctx, css(mix(shade, INK, 0.2), 0.5), ink * 0.55);
}
