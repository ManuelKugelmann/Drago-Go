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

// A shuffled copy.
export function shuffled(random, list) {
    const copy = [...list];
    for (let last = copy.length - 1; last > 0; last--) {
        const other = integer(random, 0, last);
        [copy[last], copy[other]] = [copy[other], copy[last]];
    }
    return copy;
}
