// Things that lie loosely instead of in a grid, though a grid holds their room: every row is pushed aside as a whole and every column up
// or down, and each thing a little on its own. Neighbours move together, so a small gap between them is enough. Pure.

const ROWS = [-0.8, 0.75, -0.3, 0.55, -0.6]; // shares of the room: how far each row lies to the left or right
const COLUMNS = [0.35, -0.7, 0.75, -0.3, 0.5, -0.75, 0.2]; // and each column higher or lower
const OWN = 0.2; // the share each thing moves by itself
const TILT = 3; // degrees at most

// -1 to 1, always the same for the same thing
const odd = (cell, turn) => (((cell + 1) * turn) % 1) * 2 - 1;

/** Where the thing number `cell` lies: { x, y } from -1 to 1 (the css says how many px that is), tilt in degrees. */
export function strewn(cell, columns) {
    const row = Math.floor(cell / columns), column = cell % columns;
    return {
        x: (1 - OWN) * ROWS[row % ROWS.length] + OWN * odd(cell, 0.618),
        y: (1 - OWN) * COLUMNS[column % COLUMNS.length] + OWN * odd(cell, 0.414),
        tilt: TILT * odd(cell, 0.732),
    };
}

/** The same for the style of an element: --x, --y, --tilt. */
export const strewnStyle = (cell, columns) => { const { x, y, tilt } = strewn(cell, columns); return `--x:${x.toFixed(2)};--y:${y.toFixed(2)};--tilt:${tilt.toFixed(1)}deg`; };
