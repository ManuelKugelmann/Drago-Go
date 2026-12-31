// Grass as single bent blades: the form of a blade, and how blades stand together in tufts with short grass between them. Pure.
const UP = -Math.PI / 2, between = ([least, most], share) => least + (most - least) * share;

/** A bent blade out of a point. turn: where it reaches, radians; reach: how far; half: half as wide as it is at its foot; droop: how far its tip hangs down, of its reach; tone: 0 dark .. 1 light. -> { tone, root, bend, tip } for bladeOn() */
export function bladeOf(root, turn, reach, half, droop, tone) {
    const head = [Math.cos(turn), Math.sin(turn)], knee = root.map((part, i) => part + head[i] * reach * 0.6), both = (point, part) => [-1, 1].map((s) => [point[0] - head[1] * s * part, point[1] + head[0] * s * part]);
    return { tone, root: both(root, half), bend: both(knee, half * 0.8), tip: [root[0] + head[0] * reach, root[1] + head[1] * reach + reach * droop] };
}

/** A blade on a path of the canvas. */
export function bladeOn(path, { root, bend, tip }) {
    path.moveTo(...root[0]);
    path.quadraticCurveTo(...bend[0], ...tip);
    path.quadraticCurveTo(...bend[1], ...root[1]);
}

/**
 * The grass of one piece of ground. any(salt, n): a chance 0..1 that is always the same for the same piece; higher: so far its feet stand over the ground's edge.
 * tufts: { many, blades, long, wide, across, fan } (fan: from its first blade to its last, radians); short, hangs: { many, long, wide, lean }, what stands between them and what hangs down over the edge.
 * -> [{ at: 0..1 along the piece, blade: of bladeOf(), from the edge there }], from the back to the front
 */
export function grassOf(any, { higher, tufts, short, hangs }) {
    const all = [];
    for (let t = 0; t < tufts.many; t++) {
        const at = (t + any(83, t)) / tufts.many, size = 0.35 + 0.65 * any(89, t) ** 2, many = Math.round(between(tufts.blades, size));
        for (let k = 0; k < many; k++) {
            const n = t * 16 + k, share = (k + any(97, n)) / many - 0.5, reach = between(tufts.long, size * (0.5 + 0.5 * any(101, n)));
            all.push({ at, blade: bladeOf([share * tufts.across * size, -higher], UP + share * tufts.fan, reach, between(tufts.wide, any(103, n)), Math.abs(share) * 0.5, any(107, n) * 0.8) });
        }
    }
    for (let k = 0; k < short.many; k++) all.push({ at: (k + any(109, k)) / short.many, blade: bladeOf([0, -higher], UP + (any(113, k) - 0.5) * short.lean, between(short.long, any(127, k)), between(short.wide, any(131, k)), 0.1, 0.3 + any(137, k) * 0.7) });
    for (let k = 0; k < hangs.many; k++) all.push({ at: (k + any(139, k)) / hangs.many, blade: bladeOf([0, -higher - 2], -UP + (any(149, k) - 0.5) * hangs.lean, between(hangs.long, any(151, k) ** 2), between(hangs.wide, any(157, k)), 0, 0.2 + any(163, k) * 0.6) });
    return all;
}
