// Where the open sky ends over the land: rain and snow fall down to there and no further. Pure.

/**
 * solid(x, y): whether a cell is ground or built; left, right: the columns in sight; top, bottom: the rows in sight.
 * -> for every column from left to right the row of its first solid cell from above (bottom + 1: it is open all the way down)
 */
export function skyline(solid, { left, right, top, bottom }) {
    const rows = [];
    for (let x = left; x <= right; x++) {
        let y = top;
        while (y <= bottom && !solid(x, y)) y++;
        rows.push(y);
    }
    return rows;
}

/** rows: of skyline, from column `left` on; spotOf(x, y): where a corner of a cell is in the window, px; wide: of the window, px. -> the outline of the open sky as a clip-path */
export function skyPath(rows, left, spotOf, wide) {
    const points = ['0 0', `${wide}px 0`];
    for (let n = rows.length - 1; n >= 0; n--) {
        const [from, level] = spotOf(left + n, rows[n]), [to] = spotOf(left + n + 1, rows[n]);
        points.push(`${Math.round(to)}px ${Math.round(level)}px`, `${Math.round(from)}px ${Math.round(level)}px`);
    }
    return `polygon(${points.join(', ')})`;
}
