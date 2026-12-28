// Things that are drawn because their paintings have not arrived yet, on a slow phone or at the very first visit: each is painted in its place as soon as its pictures are there.

/** painted(id, state): the inside of the thing's picture, or null; find(mark): the <svg> that carries the mark, or null while it is not in the page. */
export function createLate(painted, find) {
    const drawn = new Map(); // mark -> { id, state }
    let marks = 0;
    return {
        /** -> the mark for the <svg> of a thing that was drawn just now. */
        mark(id, state) { drawn.set(++marks, { id, state }); return marks; },
        /** Some more pictures have come. */
        paint() {
            for (const [mark, { id, state }] of drawn) {
                const inside = painted(id, state), svg = inside === null ? null : find(mark);
                if (!svg) continue;
                svg.innerHTML = inside; // the <svg> itself stays: its size was measured
                drawn.delete(mark);
            }
        },
        /** Nothing more comes: what is drawn now stays drawn. */
        close() { drawn.clear(); },
    };
}
