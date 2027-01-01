// Where a meadow without its green is paler (pure): patches, wide and low as they are seen over flat land, only on the ground.
const GROUND = [0.57, 0.66], MOST = 0.5; // from there down lies meadow in all paintings of one, as shares of the height; how pale it is at most
const WAVES = [[7.3, 23, 0.4], [-11.9, 31, 2.1], [17.7, -43, 4.4], [5.1, 61, 1.3], [-29.3, 17, 3.2], [37.1, 71, 5.6]]; // how often each goes up and down across and down the picture, and where it begins

const over = (from, to, x) => { const t = Math.max(0, Math.min(1, (x - from) / (to - from))); return t * t * (3 - 2 * t); };

/** x, y: shares of the painting. -> how much of the pale colour lies there, 0 .. MOST */
export function paleAt(x, y) {
    const high = WAVES.reduce((sum, [across, down, start], i) => sum + Math.sin(across * x + down * y + start + 1.7 * Math.sin(9 * x - 13 * y + i)) / (1 + i * 0.25), 0);
    return MOST * over(0, 2.2, high) * over(...GROUND, y);
}
