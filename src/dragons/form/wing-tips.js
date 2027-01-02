// A flat wing seen edge-on would be gone but for a line. So its outer part lies in a few shallow folds, as the last feathers of a bird lie at different angles: from wherever one looks, some of it is seen. Pure.
const FROM = 0.5, TO = 0.95, MUCH = 0.1, TIMES = 6; // where the folds begin and are full, how far they go to either side, shares of the wing's length; how close they lie: waves in one round about the shoulder

/** out: along the wing from its root, back: across it, to its rear edge; shares of its length. -> [how far out of its plane that point goes, away from the body, how steep it is there along, and across] */
export function foldedAt(out, back) {
    const far = Math.hypot(out, back), t = Math.min(1, (far - FROM) / (TO - FROM));
    if (t <= 0) return [0, 0, 0];
    const round = TIMES * Math.atan2(back, out), share = t * t * (3 - 2 * t), high = -MUCH * Math.sin(round), farther = high * (share + (far * 6 * t * (1 - t)) / (TO - FROM)), about = -MUCH * TIMES * Math.cos(round) * share;
    return [high * share * far, (farther * out - about * back) / far, (farther * back + about * out) / far];
}
