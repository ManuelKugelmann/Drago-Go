// How a bed is planted: in rows along its longer side as it was laid out, so many plants in each row. Pure. What a crop needs: APART below; where a bed lies: plots.js.
// Roots and stalks stand close, what spreads needs a metre of its own. [plants for a metre of a row, rows for a metre of depth]
const APART = { carrot: [2, 2], potato: [2, 1], tomato: [2, 1], pumpkin: [1, 1], wheat: [2, 2], strawberry: [2, 1], cress: [2, 2], flowers: [2, 1], chili: [2, 1], currants: [1, 1], flax: [2, 2], hazel: [1, 1], cactus: [1, 1] };

/** -> { rows, each } */
export const rowsOf = ({ wide, deep }, crop) => ({ rows: deep * APART[crop][1], each: wide * APART[crop][0] });

/** Where each plant stands. -> [{ x, z: metres of the field, size: about 1, turned }], the farthest row first; a little uneven, as a hand sets them */
export function plantsOf(plot, crop, seed = 1) {
    const { rows, each } = rowsOf(plot, crop), angle = (plot.turn * Math.PI) / 180, [cos, sin] = [Math.cos(angle), Math.sin(angle)], uneven = (n, by) => Math.sin(seed * 7.1 + n * 4.7) * by;
    return Array.from({ length: rows * each }, (_, i) => {
        const row = Math.floor(i / each), u = ((i % each) + 0.5) * (plot.wide / each) - plot.wide / 2 + uneven(i, 0.05), v = (row + 0.5) * (plot.deep / rows) - plot.deep / 2 + uneven(i + 3, 0.04);
        return { x: plot.x + u * 0.94 * cos - v * 0.9 * sin, z: plot.z + u * 0.94 * sin + v * 0.9 * cos, size: 1 + uneven(i + 5, 0.1), turned: (i * 7 + seed) % 3 === 1 };
    }).sort((a, b) => a.z - b.z);
}
