// The path of the classes over the meadow: a stone for each of them, from the first class at the child's feet to the last one up on the
// hill. It winds to and fro in rows, every stone a little higher than the one before it. Shares of the world in hundredths. Pure.
const ROW = 4;               // stones between two bends
const ACROSS = [13, 87];     // the first row reaches from here to there
const FROM = 90, STEP = 2.4; // the foot of the hill; so much higher lies the next stone
const RISE = 24;             // from a row to the next
const NARROWER = 0.03, SMALLER = 0.08; // each row, because it is farther away

/** -> [{ x, y: middle of the stone, size: 1 for the nearest }] */
export function stonePath(count) {
    return Array.from({ length: count }, (_, i) => {
        const row = Math.floor(i / ROW), along = i % ROW, way = along / (ROW - 1), across = ACROSS[0] + (ACROSS[1] - ACROSS[0]) * (row % 2 ? 1 - way : way);
        return { x: 50 + (across - 50) * (1 - NARROWER * row), y: FROM - RISE * row - STEP * along, size: 1 - SMALLER * row };
    });
}

/** How large the stone is drawn: from its middle to its edge, as a share of the world's width. A far one is not as small as it would be, or nobody could read it; none lies on its neighbour. */
export const stoneReach = (size) => (0.098 + 0.04 * (1 - size)) * (0.82 + 0.18 * size);

/** A soft line through all of them, as the d of an SVG path in the same shares. */
export function pathLine(stones) {
    const at = ({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`, middle = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    let line = `M${at({ x: stones[0].x, y: 104 })} L${at(stones[0])}`;
    for (let i = 1; i < stones.length; i++) {
        const a = stones[i - 1], b = stones[i], bend = Math.abs(a.x - b.x) < 8, out = Math.sign(a.x - 50) * 9;
        line += bend ? ` C${at({ x: a.x + out, y: a.y - 3 })} ${at({ x: b.x + out, y: b.y + 3 })} ${at(b)}` : ` Q${at({ x: middle(a, b).x, y: middle(a, b).y + (i % 2 ? 1.6 : -1.6) })} ${at(b)}`;
    }
    return line;
}
