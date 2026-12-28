// Drawing from the injected `random` (() => 0..1). Pure.

// Whole number in from..to (both included). Safe for random() === 0 and for values right below 1.
export function integer(random, from, to) {
    const span = to - from + 1;
    const roll = Math.min(Math.max(random(), 0), 1);
    return from + Math.min(Math.floor(roll * span), span - 1);
}

export function pick(random, list) {
    return list[integer(random, 0, list.length - 1)];
}

/** For lines that come again and again: one after the other out of a list, never the same twice in a row; the first one by chance. -> (list) => line */
export function inTurn(random) {
    const at = new Map();
    return (list) => { at.set(list, ((at.get(list) ?? integer(random, 0, list.length - 1)) + 1) % list.length); return list[at.get(list)]; };
}

// A shuffled copy.
export function shuffled(random, list) {
    const copy = [...list];
    for (let last = copy.length - 1; last > 0; last--) {
        const other = integer(random, 0, last);
        [copy[last], copy[other]] = [copy[other], copy[last]];
    }
    return copy;
}

// One key of `weights` ({ key: weight }), drawn in proportion to its weight.
export function weighted(random, weights) {
    const entries = Object.entries(weights);
    const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
    let rest = Math.min(Math.max(random(), 0), 1) * total;
    for (const [key, weight] of entries) {
        rest -= weight;
        if (rest < 0) return key;
    }
    return entries.at(-1)[0];
}
