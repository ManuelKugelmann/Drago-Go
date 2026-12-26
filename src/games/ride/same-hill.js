// "Reihen-Rutsch": while the child chooses its row the hill is made anew for every row, and it shall be the same hill each time.
// A chance that tells its numbers again from the first one does that. Pure; the chance itself is handed in.

/** -> a chance like `random`, with rewind(): from then on it says again what it has said so far, and goes on with new numbers after that. */
export function retelling(random) {
    const said = [];
    let at = 0;
    const next = () => {
        if (at === said.length) said.push(random());
        return said[at++];
    };
    next.rewind = () => { at = 0; };
    return next;
}
