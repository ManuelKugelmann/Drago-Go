// "Obstsalat" where nothing may fly (reduced motion): the branch the fruit hangs on. It reaches in from one side, thick there and thin at the other end. Painted once.
import { handOf, leaf, LINE } from './fruit.js';

const THICK = 0.2, THIN = 0.075; // half of what it is thick at its root and at its end, in radii of a fruit
const BARK = { mid: '#7c5d41', light: '#a78560', dark: '#4d3527' };
// where it has leaves, as shares of its length, which way each of them goes and how long it is, radii; first those behind it, in its shade
const BEHIND = [[0.1, [-2.2, 0.42], [-1.2, 0.5]], [0.33, [1.9, 0.44], [-0.7, 0.36]], [0.52, [-1.7, 0.4]], [0.7, [0.9, 0.46], [2.3, 0.4]], [0.88, [-2, 0.44], [-0.9, 0.34]]];
const BEFORE = [[0.04, [-0.8, 0.5]], [0.37, [-1.9, 0.38], [-1.1, 0.54], [-0.3, 0.42]], [0.55, [0.6, 0.4]], [0.68, [-1.3, 0.46]], [0.83, [-0.5, 0.52], [1, 0.38]], [0.97, [-2.4, 0.5], [2.6, 0.42]]];

/** The middle of the branch at a share of its length, from the left: { y: radii above or below where it is fastened, half: how thick }. root: 'left' or 'right' */
export function branchAt(share, root) {
    const far = root === 'left' ? share : 1 - share;
    return { y: 0.16 * Math.sin(far * Math.PI * 0.9) - 0.1 * far + 0.03 * Math.sin(far * 17), half: THICK + (THIN - THICK) * far ** 0.8 };
}

/** ctx: one is a radius, 0 0 its left end. long: radii from edge to edge of the picture. */
export function paintBranch(ctx, long, root) {
    const hand = handOf(`branch-${root}`), steps = 60, spot = (share, up) => { const { y, half } = branchAt(share, root); return [share * long, y + up * half]; };
    const edge = () => {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) ctx.lineTo(...spot(i / steps, -1 - 0.12 * Math.sin(i * 1.9)));
        for (let i = steps; i >= 0; i--) ctx.lineTo(...spot(i / steps, 1 + 0.14 * Math.sin(i * 1.3)));
        ctx.closePath();
    };
    const side = root === 'left' ? 1 : -1, leaves = (all) => { // the other branch has them the other way round
        for (const [at, ...some] of all) for (const [turn, size] of some) leaf(ctx, ...spot(side > 0 ? at : 1 - at, 0.7 * Math.sin(turn)), side > 0 ? turn : Math.PI - turn, size * (0.9 + hand() * 0.25));
    };
    leaves(BEHIND);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgb(38 58 52 / 0.38)';
    ctx.fillRect(-1, -2, long + 2, 4);
    ctx.globalCompositeOperation = 'source-over';
    edge();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = BARK.mid;
    ctx.fillRect(-1, -2, long + 2, 4);
    ctx.lineCap = 'round';
    for (let i = 0; i < long * 26; i++) { // the bark: strokes along it, light on its upper side, dark on the lower one
        const share = hand(), up = hand() * 2 - 1, run = (0.12 + hand() * 0.4) / long;
        ctx.strokeStyle = up < -0.1 + hand() * 0.3 ? BARK.light : BARK.dark;
        ctx.globalAlpha = 0.14 + 0.34 * Math.abs(up);
        ctx.lineWidth = 0.02 + hand() * 0.035;
        ctx.beginPath();
        ctx.moveTo(...spot(share, up));
        ctx.lineTo(...spot(share + run, up + (hand() - 0.5) * 0.2));
        ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = LINE.colour;
    ctx.lineWidth = LINE.thin;
    edge();
    ctx.stroke();
    ctx.globalAlpha = 1;
    leaves(BEFORE);
}
