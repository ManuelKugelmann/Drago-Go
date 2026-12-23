// "Schneeball-Doppel": the field the snowballs roll on. Pure; chance is handed in.
// A field is a list of size · size places, row by row from the top left; a place holds the step of the ball that lies there
// (0: the smallest, the start value of the round's row) or null. Two balls of one step that meet become one of the next.

export const DIRECTIONS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

/** The places of each lane, from the side the balls roll towards. */
function lanes(size, direction) {
    const [dx, dy] = DIRECTIONS[direction], all = [];
    for (let lane = 0; lane < size; lane++) {
        const places = [];
        for (let step = 0; step < size; step++) {
            const along = dx + dy > 0 ? size - 1 - step : step;
            places.push(dx ? lane * size + along : along * size + lane);
        }
        all.push(places);
    }
    return all;
}

/**
 * All balls roll one way until something stops them. -> { field, rolled: [{ from, to, step }], joined: [{ at, step }] }
 * `rolled` has every ball that was on the field (also one that stays); `joined` the places where two became one, with the
 * new step. A ball joins once in a move. Nothing moved: rolled is empty and `field` is the one handed in.
 */
export function roll(field, size, direction) {
    const next = Array(field.length).fill(null), rolled = [], joined = [];
    let moved = false;
    for (const places of lanes(size, direction)) {
        let free = 0, open = false; // open: the ball before the free place may still take one of its step
        for (const from of places) {
            const step = field[from];
            if (step === null) continue;
            if (open && next[places[free - 1]] === step) {
                const to = places[free - 1];
                next[to] = step + 1;
                joined.push({ at: to, step: step + 1 });
                rolled.push({ from, to, step });
                [open, moved] = [false, true];
                continue;
            }
            const to = places[free++];
            next[to] = step;
            rolled.push({ from, to, step });
            open = true;
            if (to !== from) moved = true;
        }
    }
    return moved ? { field: next, rolled, joined } : { field, rolled: [], joined: [] };
}

/** Can any ball still roll or join? */
export const stuck = (field, size) => Object.keys(DIRECTIONS).every((direction) => roll(field, size, direction).rolled.length === 0);

/** A new smallest ball on a free place: -> { field, at }, or null when the field is full. */
export function drop(random, field) {
    const free = field.flatMap((step, at) => (step === null ? [at] : []));
    if (free.length === 0) return null;
    const at = free[Math.floor(random() * free.length)];
    return { field: field.map((step, place) => (place === at ? 0 : step)), at };
}

/**
 * The dragon's help on a field where nothing can roll: it melts the small balls, so the largest ones stay (those of the
 * highest step and of the one below it; only the highest where that leaves no room) and balls can roll again. The highest
 * step that was reached is never lost.
 */
export function melted(field, size) {
    const top = Math.max(...field.map((step) => step ?? -1));
    const kept = (least) => field.map((step) => (step !== null && step >= least ? step : null));
    const both = kept(top - 1);
    return stuck(both, size) ? kept(top) : both;
}

/** The field a round starts with: two smallest balls. */
export function firstField(random, size) {
    const one = drop(random, Array(size * size).fill(null));
    return drop(random, one.field).field;
}
