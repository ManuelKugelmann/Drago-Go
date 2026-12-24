// A coarse body for something that is given as triangles (the near things of a painting with depth): the ground under it is cut
// into squares, and over every square in which it rises stands a box as high as it is there. Pure.
import { box } from './solids.js';

/**
 * positions: three numbers a corner, three corners a triangle. cell: the side of a square. floor: the height of the ground.
 * least: lower than this over the ground it is ground. -> boxes (solids.js); squares side by side of about one height are one box.
 */
export function columnsOf(positions, { cell, floor = 0, least }) {
    const tops = new Map(); // "column,row" -> how high
    for (let i = 0; i + 8 < positions.length; i += 9) {
        const xs = [positions[i], positions[i + 3], positions[i + 6]], ys = [positions[i + 1], positions[i + 4], positions[i + 7]], zs = [positions[i + 2], positions[i + 5], positions[i + 8]];
        const top = Math.max(...ys);
        if (top - floor < least) continue;
        for (let column = Math.floor(Math.min(...xs) / cell); column <= Math.floor(Math.max(...xs) / cell); column++) {
            for (let row = Math.floor(Math.min(...zs) / cell); row <= Math.floor(Math.max(...zs) / cell); row++) {
                const key = `${column},${row}`;
                tops.set(key, Math.max(tops.get(key) ?? -Infinity, top));
            }
        }
    }
    const rows = new Map();
    for (const [key, top] of tops) { const [column, row] = key.split(',').map(Number); rows.set(row, [...(rows.get(row) ?? []), [column, top]]); }
    const boxes = [];
    for (const [row, cells] of rows) {
        cells.sort((a, b) => a[0] - b[0]);
        let run = null;
        const close = () => { if (run) boxes.push(box([((run.from + run.to + 1) / 2) * cell, floor, (row + 0.5) * cell], [(run.to - run.from + 1) * cell, run.top - floor, cell])); };
        for (const [column, top] of cells) {
            if (run && column === run.to + 1 && Math.abs(top - run.top) <= least) { run.to = column; run.top = Math.max(run.top, top); } else { close(); run = { from: column, to: column, top }; }
        }
        close();
    }
    return boxes;
}