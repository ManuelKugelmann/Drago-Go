// The dragon that goes along in the land: where it can stand, and how it gets from one place to another. Pure.
// It stands in a cell: the cell under it bears it, its own column is free as high as it is tall, and the columns beside it from the cell over its
// feet on (its tail may lie on a step, but not on a lamp or in a ladder). Everywhere here what(x, y) says what a cell is: 'ground' bears and is in the
// way, 'open' (a ladder, a lamp) is only in the way, 'air' is free. It never falls and is never walled in: where the ground under it goes, or something is set where it
// stands, it flutters to the nearest place that has room. And it stays in sight: where the window leaves it behind, it comes into it.

export const REACH = 12; // rows up and down it looks for a place to stand in a column
const ASIDE = 2, NEAR = 3, AROUND = 8; // columns beside the work it stands; rows it may stand away from the work before it flutters to it; columns it looks around for room
const INTO = 5; // columns and rows round the end of a way that was dug in which it looks for a place in it
const SEEN = 2; // cells of it, from its feet up, that lie in the window when it counts as in sight: a low window need not hold all of a grown one
const WALKS = 4; // places it walks at most: a longer way it flies in one go, the child does not wait for it

/** Whether a dragon `tall` cells high can stand with its feet in the cell (x, y). */
export function stands(what, x, y, tall) {
    if (what(x, y + 1) !== 'ground') return false;
    for (let up = 0; up < tall; up++) {
        if (what(x, y - up) !== 'air') return false;
        for (const beside of [x - 1, x + 1]) if (what(beside, y - up) === (up ? 'ground' : 'open') || (up && what(beside, y - up) === 'open')) return false;
    }
    return true;
}

const AWAY = 0.3; // of a cell it stands away from the edge of a hole: its feet are wider than the middle of a cell

/**
 * How far beside the middle of its cell (x, y) it stands, cells: where the ground ends at one side and goes on level at the other, a little towards the ground,
 * so no foot stands over the hole. 0 everywhere else: between two holes, beside a step up or a wall, on level ground.
 */
export function asideAt(what, x, y) {
    const level = (beside) => what(beside, y) === 'air' && what(beside, y + 1) === 'ground', drop = (beside) => what(beside, y) !== 'ground' && what(beside, y + 1) !== 'ground';
    return drop(x - 1) && level(x + 1) ? AWAY : drop(x + 1) && level(x - 1) ? -AWAY : 0;
}

/** The row nearest to `near` where it can stand in column x, upwards first; null: none within `reach` rows. */
export function footing(what, x, near, tall, reach = REACH) {
    for (let far = 0; far <= reach; far++) for (const y of far ? [near - far, near + far] : [near]) if (stands(what, x, y, tall)) return y;
    return null;
}

/**
 * Its way from where it stands ({ x, y }) to column `to`: [{ x, y, flies }], a place for every column it can stand in. A step up or down of one
 * cell it hops; where the next place lies further away, or a column in between has no room, it flutters there (flies).
 */
export function wayTo(what, from, to, tall) {
    const way = [], side = Math.sign(to - from.x);
    let at = from, over = false;
    for (let x = from.x + side; side && x !== to + side; x += side) {
        const y = footing(what, x, at.y, tall);
        if (y == null) { over = true; continue; }
        at = { x, y, flies: over || Math.abs(y - at.y) > 1 };
        way.push(at);
        over = false;
    }
    return way;
}

/**
 * Where it goes when the child has worked at `cells` ([[x, y]]): beside them, on the side it comes from, and down or up to them if they lie far
 * from where its way ends. A way of more than `WALKS` places it flies in one go. -> the way, as of wayTo
 */
export function wayBeside(what, from, cells, tall) {
    const columns = cells.map(([x]) => x), left = Math.min(...columns) - ASIDE, right = Math.max(...columns) + ASIDE, low = Math.max(...cells.map(([, y]) => y));
    const to = from.x <= (left + right) / 2 ? left : right, way = wayTo(what, from, to, tall), end = way[way.length - 1] ?? from;
    const y = end.x === to && Math.abs(end.y - low) > NEAR ? footing(what, to, low, tall, NEAR) : null;
    const whole = y == null || y === end.y ? way : [...way, { x: to, y, flies: true }];
    return whole.length > WALKS ? [{ ...whole[whole.length - 1], flies: true }] : whole;
}

/**
 * Where it goes when the shovel has cut a way that ends at the point [x, y]: into it, near its end, but not in front of it. -> the way, as of wayTo; null: there is no room for it
 */
export function wayInto(what, from, [x, y], tall) {
    let best = null, least = Infinity;
    for (let column = Math.floor(x) - INTO; column <= Math.floor(x) + INTO; column++) for (let row = Math.floor(y) - INTO; row <= Math.floor(y) + INTO; row++) {
        const aside = Math.abs(column + 0.5 - x), far = Math.hypot(aside, row + 0.5 - y) + (aside < ASIDE - 0.5 ? ASIDE : 0);
        if (far < least && stands(what, column, row, tall)) [best, least] = [{ x: column, y: row }, far];
    }
    if (!best) return null;
    if (best.x === from.x && best.y === from.y) return [];
    const way = wayTo(what, from, best.x, tall), end = way[way.length - 1];
    return end && end.x === best.x && end.y === best.y && way.length <= WALKS ? way : [{ ...best, flies: true }];
}

/**
 * The part of the window it may stand in: cellOf(x, y): the cell under a point of the window, px; free: { left, right, top, bottom } px, what the
 * signs above and the row of things below leave; half: cells from its middle to its side. -> { left, right, top, bottom }: the columns its middle
 * may be in, so that all of it is in the window, and the rows that are whole in the free part.
 */
export function windowOf(cellOf, free, half) {
    const [left, top] = cellOf(free.left, free.top), [right, bottom] = cellOf(free.right, free.bottom);
    return { left: left + half, right: right - half, top: top + 1, bottom: bottom - 1 };
}

/**
 * The place it has when it must be seen: where it is, if that lies in the window (of windowOf), else the nearest place in it that has room ({ x, y, flies: true }); null: the window has none.
 * A window with `all` wants the whole of it inside, head and all; otherwise SEEN cells of it are enough.
 */
export function inSight(what, at, { left, right, top, bottom, all = false }, tall) {
    const fits = (x, y) => x >= left && x <= right && y - (all ? tall : Math.min(tall, SEEN)) + 1 >= top && y <= bottom;
    if (fits(at.x, at.y)) return at;
    const from = Math.max(left, Math.min(right, at.x)), near = Math.max(top, Math.min(bottom, at.y)), rows = [];
    for (let far = 0; far <= bottom - top; far++) for (const y of far ? [near - far, near + far] : [near]) if (fits(from, y)) rows.push(y);
    for (let far = 0; far <= right - left; far++) {
        for (const x of far ? [from - far, from + far] : [from]) {
            const y = x >= left && x <= right ? rows.find((row) => stands(what, x, row, tall)) : undefined;
            if (y !== undefined) return { x, y, flies: true };
        }
    }
    return null;
}

/** The place it has when the land around it has changed: where it stands if it still can, else the nearest one with room ({ x, y, flies: true }). */
export function settled(what, at, tall) {
    if (stands(what, at.x, at.y, tall)) return at;
    for (let far = 0; far <= AROUND; far++) {
        for (const x of far ? [at.x - far, at.x + far] : [at.x]) {
            const y = footing(what, x, at.y, tall);
            if (y != null) return { x, y, flies: true };
        }
    }
    return at;
}
