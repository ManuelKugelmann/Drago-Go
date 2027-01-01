// Trees without leaves, drawn by code into the sheet of plants (pictures.js) while it is winter on the real map: a bough with its twigs for each mass of a crown, which the shader roots in the stem
// or in a limb, and whole bare trees for afar.
// Under the lines lies a thin haze of the finest twigs, as a painter would do it; the shader lets the air be seen through it (plant-materials.js).
import { canvasOf } from '../../drawn.js';

/** Haze: how wide it lies around a twig, as shares of the picture, one over the other so that it has no edge, and how much of each there is. */
const HAZE = { wide: [0.050, 0.034, 0.018], much: 0.06 };
/** A bough in greys, the shader colours it; a whole tree in its own colours: haze, and the lines from the stem to the last twigs. */
const GREYS = { haze: 'rgb(150 150 150)', lines: ['rgb(78 78 78)', 'rgb(100 100 100)', 'rgb(126 126 126)', 'rgb(152 152 152)', 'rgb(174 174 174)'] };
const BROWNS = { haze: 'rgb(160 142 130)', lines: ['rgb(88 68 57)', 'rgb(100 79 67)', 'rgb(116 94 81)', 'rgb(134 111 97)', 'rgb(152 129 114)'] };
/** Here and there a brown leaf still hangs, where the finest twigs end: so many to a picture, in shares of it so large, in these colours. */
const LEFT = { many: 13, long: 0.052, wide: 0.024, colors: ['rgb(150 98 58)', 'rgb(172 122 70)', 'rgb(128 82 54)'] };

/** A branch begins so much thinner than the one it grows out of. */
const THINNER = 0.66;

/** The branches of one plant, thicker ones first: { x, y: where it begins, turn, long, bend, wide, depth }. spread: how far they fork, up: how much each one bends back to the sky. All of it in shares of the picture. */
export function branches(seed, { x, y, turn, long, wide, depth, forks = 3, spread = 0.62, up = 0.18, shrink = 0.74 }) {
    let step = seed;
    const chance = () => { step = (step * 16807 + 11) % 2147483647; return step / 2147483647; }, all = [];
    const grow = (from, way, length, width, level) => {
        const bend = (chance() - 0.5) * 0.5, end = way + bend, to = [from[0] + Math.cos(way + bend / 2) * length, from[1] + Math.sin(way + bend / 2) * length];
        all.push({ from, by: [from[0] + Math.cos(way) * length * 0.5, from[1] + Math.sin(way) * length * 0.5], to, wide: width, level });
        if (level >= depth) return;
        for (let i = 0; i < forks; i++) {
            const aside = ((i + 0.5) / forks - 0.5) * 2 * spread + (chance() - 0.5) * 0.35, next = end + aside, skyward = next + (-Math.PI / 2 - next) * up;
            // the middle one goes on from the tip, the others leave it a little below
            const at = Math.abs(aside) < spread / forks ? 1 : 0.62 + 0.38 * chance(), leaves = [from[0] + (to[0] - from[0]) * at, from[1] + (to[1] - from[1]) * at];
            grow(leaves, skyward, length * shrink * (0.8 + 0.35 * chance()), width * THINNER, level + 1);
        }
    };
    grow([x, y], turn, long, wide, 0);
    return all.sort((a, b) => a.level - b.level);
}

function stroke(ctx, size, rows, wide, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = wide * size;
    ctx.beginPath();
    for (const { from, by, to } of rows) { ctx.moveTo(from[0] * size, from[1] * size); ctx.quadraticCurveTo(by[0] * size, by[1] * size, to[0] * size, to[1] * size); }
    ctx.stroke();
}
/** Every branch grows thinner towards its end, down to what the next ones begin with. */
const PARTS = 5;
function tapered(ctx, size, rows, wide, color) {
    const on = ({ from, by, to }, t) => [0, 1].map((i) => ((1 - t) * (1 - t) * from[i] + 2 * t * (1 - t) * by[i] + t * t * to[i]) * size);
    ctx.strokeStyle = color;
    for (let part = 0; part < PARTS; part++) {
        ctx.lineWidth = wide * size * (1 - ((1 - THINNER) * (part + 0.5)) / PARTS);
        ctx.beginPath();
        for (const row of rows) { ctx.moveTo(...on(row, part / PARTS)); ctx.lineTo(...on(row, (part + 1) / PARTS)); }
        ctx.stroke();
    }
}
function lastLeaves(ctx, size, rows) {
    const ends = rows.filter(({ level }) => level > 2);
    for (let i = 0; i < LEFT.many; i++) {
        const { to: [x, y] } = ends[Math.floor((((i + 1) * 0.618) % 1) * ends.length)];
        ctx.fillStyle = LEFT.colors[i % LEFT.colors.length];
        ctx.beginPath();
        ctx.ellipse(x * size, (y + LEFT.long / 2) * size, LEFT.wide / 2 * size, LEFT.long / 2 * size, 0.5 * (i % 3 - 1), 0, Math.PI * 2);
        ctx.fill();
    }
}
function draw(size, rows, { haze, lines }, least, leaves = false) {
    const [canvas, ctx] = canvasOf(size, size);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.globalAlpha = HAZE.much; // one stroke for all of it, or it would grow thick where it crosses itself
    for (const wide of HAZE.wide) stroke(ctx, size, rows.filter(({ level }) => level >= least), wide, haze);
    ctx.globalAlpha = 1;
    const deepest = Math.max(...rows.map(({ level }) => level));
    for (let level = deepest; level >= 0; level--) {
        const those = rows.filter((one) => one.level === level);
        if (those.length) tapered(ctx, size, those, those[0].wide, lines[Math.min(lines.length - 1, level)]);
    }
    if (leaves) lastLeaves(ctx, size, rows);
    return canvas;
}

/** The bough of one mass of a crown, rooted in the middle of the lower edge; which: each card is another one. */
export const drawnTwigs = (size, which) => draw(size, branches(311 + which * 97, { x: 0.5, y: 0.995, turn: -Math.PI / 2 + (which % 3 - 1) * 0.10, long: 0.30, wide: 0.046, depth: 5, forks: 2, spread: 0.60, up: 0.10, shrink: 0.78 }), GREYS, 2, which === 1);

/** A whole tree for afar. column: a poplar, narrow and steep. */
export const drawnBare = (size, which, column) => draw(size, branches(733 + which * 131, column ? { x: 0.5, y: 0.995, turn: -Math.PI / 2, long: 0.26, wide: 0.040, depth: 5, forks: 3, spread: 0.30, up: 0.55, shrink: 0.80 }
    : { x: 0.5, y: 0.995, turn: -Math.PI / 2, long: 0.27, wide: 0.052, depth: 5, forks: 3, spread: 0.78, up: 0.20, shrink: 0.76 }), BROWNS, 2);
