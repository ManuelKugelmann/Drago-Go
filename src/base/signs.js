// Where the name signs of the home hang. Pure. A sign hangs in the middle over its thing; near the edge of the screen
// it moves in, so that it can be read in full.
const EDGE = 4, APART = 2; // px to the edge of the screen, and between two signs

/** How far a sign must move sideways to be inside; sign: { x, width } from the left edge of the view, view: its width. */
export function shiftInto(sign, view) {
    const most = Math.max(EDGE, view - EDGE - sign.width);
    return Math.round(Math.min(most, Math.max(EDGE, sign.x)) - sign.x);
}

const meet = (a, b) => a.x < b.x + b.width + APART && b.x < a.x + a.width + APART && a.y < b.y + b.height + APART && b.y < a.y + a.height + APART;

/**
 * All signs at once. signs: [{ x, y, width, height, middle }], middle: where their thing stands; taken: boxes that are in the way.
 * -> for each its shift in px, or null: its thing is out of sight, the sign would hang above the screen, or there is no free place for it.
 */
export function placeSigns(signs, view, taken = []) {
    const boxes = [...taken];
    return signs.map((sign) => {
        if (sign.middle < 0 || sign.middle > view || sign.y < 0) return null;
        const shift = shiftInto(sign, view), box = { ...sign, x: sign.x + shift };
        if (boxes.some((other) => meet(box, other))) return null;
        boxes.push(box);
        return shift;
    });
}
