// The corner of a page that is folded over: where its fold lies and where its tip is. Pure. Places are [so far in from the corner, so far up], px.
const STEEP = 0.38; // the fold never lies flatter than this, or it would run along the whole page

/** Where the tip can be: the fold is not too flat or steep and ends on the edges of the page, which is so wide and high. */
export function within([into, up], [wide, high]) {
    const x = Math.max(0, into), y = Math.max(0, up), a = Math.max(x, y * STEEP), b = Math.max(y, x * STEEP), share = Math.min(1, (2 * wide * a) / (a * a + b * b || 1), (2 * high * b) / (a * a + b * b || 1));
    return [a * share, b * share];
}

/** tip: of the paper -> { low: how far in the fold meets the lower edge, side: how far up it meets the one at the side, tip }; the fold lies in the middle between the corner and its tip */
export function foldOf(tip) {
    const [into, up] = tip, square = into * into + up * up;
    return { low: into ? square / (2 * into) : 0, side: up ? square / (2 * up) : 0, tip };
}

/** The three outlines, drawn from the corner at [0, 0]: `gone` what is seen instead of the corner (round: px, as the page is there), `flap` the back of the paper with a soft tip, `crease` its fold. to: which way in is, 1 to the right, -1 to the left. */
export function outlines({ low, side, tip: [into, up] }, to, round = 0) {
    const at = (x, y) => `${(x * to).toFixed(1)} ${(-y).toFixed(1)}`, mix = (a, b, share) => a + (b - a) * share, soft = 0.14, bow = 0.07, edge = Math.min(round, low, side);
    const [bendX, bendY] = [low / 2 - into * bow, side / 2 - up * bow]; // paper is no tin: its fold is a little bent towards the corner
    const crease = `Q${at(bendX, bendY)} ${at(0, side)}`;
    return {
        gone: `M${at(0, edge)}Q${at(0, 0)} ${at(edge, 0)}L${at(low, 0)}${crease}Z`,
        flap: `M${at(low, 0)}${crease}L${at(mix(into, 0, soft), mix(up, side, soft))}Q${at(into, up)} ${at(mix(into, low, soft), mix(up, 0, soft))}Z`,
        crease: `M${at(low, 0)}${crease}`,
    };
}

/** Whether a page that is let go there turns: the tip has come farther than a third of its width. */
export const turnsAt = ([into], width) => into > width / 3;
