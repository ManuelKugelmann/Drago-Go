// A hewn stone in its cell: no side straight on the ruler, corners broken off, one more than the other. Pure; layers as draw.js takes them.
const GAP = [0.01, 0.035], BOW = 0.022; // of the cell: the joint at each side; so far a side bends in or out at its middle
const BROKEN = [0.05, 0.13], MUCH = 0.12, OFTEN = 0.22; // of a side: what is broken off at a corner; so much more of it, and at one corner in how many
const LIGHT = { above: 0.055, left: 0.04 }, SHADE = { right: 0.06, below: 0.085 }; // how wide a stroke of light or shade is where it is widest
const JOINT = 0.09, MIDDLE = 0.3; // of the cell: the joint between two stones, half its width; where four meet
const INWARD = [[0, 1], [-1, 0], [0, -1], [1, 0]]; // from the upper, right, lower, left side
const between = ([least, most], share) => least + (most - least) * share;

/** A point on side k (0 above, then clockwise): at so much of its way, so far inside the cell. */
const onSide = (k, way, inside) => [[way, inside], [1 - inside, way], [1 - way, 1 - inside], [inside, 1 - way]][k];

/** A stroke of the brush along points of side k, thin at both ends. wide: at its middle. -> its outline */
function stroke(points, k, wide) {
    const [dx, dy] = INWARD[k], last = points.length - 1;
    return [...points, ...points.map(([x, y], n) => { const thick = wide * [0.25, 1, 0.75, 0.1][Math.round(n / last * 3)]; return [x + dx * thick, y + dy * thick]; }).reverse()];
}

/** any(n): a number from 0 to 1 that belongs to this cell, another one for every n; beside: { right, below }: whether something is built there; corners: from the upper left clockwise, whether all three cells round it are built. */
export function stone(any, beside) {
    const cuts = [0, 1, 2, 3].map((k) => { const more = any(20 + k) < OFTEN ? MUCH : 0; return [between(BROKEN, any(k)) + more * any(30 + k), between(BROKEN, any(4 + k)) + more]; }); // at the corner before side k: of the side before it, of side k
    const [above, right, below, left] = [0, 1, 2, 3].map((k) => {
        const gap = between(GAP, any(8 + k)), way = [cuts[k][1], 0.36 + 0.28 * any(12 + k), 1 - cuts[(k + 1) % 4][0]];
        return way.map((part, n) => onSide(k, part, n === 1 ? Math.max(0.004, gap + BOW * (2 * any(16 + k) - 1)) : gap));
    });
    const joints = [];
    if (beside.right) joints.push([[1 - JOINT, 0.15], [1 + JOINT, 0.15], [1 + JOINT, 0.85], [1 - JOINT, 0.85]]);
    if (beside.below) joints.push([[0.15, 1 - JOINT], [0.85, 1 - JOINT], [0.85, 1 + JOINT], [0.15, 1 + JOINT]]);
    [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([u, v], n) => { if (beside.corners[n]) joints.push([[u - MIDDLE, v], [u, v - MIDDLE], [u + MIDDLE, v], [u, v + MIDDLE]]); });
    return [{
        joint: joints,
        body: [[...above, ...right, ...below, ...left]],
        shade: [stroke(right, 1, SHADE.right), stroke([right[2], ...below], 2, SHADE.below)],
        light: [stroke([left[2], ...above], 0, LIGHT.above), stroke(left, 3, LIGHT.left)],
        tone: any(40),
    }];
}
