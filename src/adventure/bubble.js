// Where the words of the dragon hang in a window wider than high: over its head, the words in the middle over it and the button beside them, as near
// to it as the window lets them, and under its feet where there is no room above. Pure.
const EDGE = 12; // px the bubble keeps from the window's edges
const TIP = 9; // px between the bubble and what its tip points at
const CORNER = 32; // px: the tip stays clear of the bubble's round corners
const UNDER = 0.45; // tiles under the middle of the dragon's tile its feet end
const SLACK = 80; // px of room above the bubble it takes to come up from under the feet again: on a walk the room changes a little, and the words stay on their side

/**
 * at: { x, y, unit } the dragon's tile on the screen, px, and the px of a tile there; window: { width, height }; bubble: { width, height, words: px the
 * words are wide in it, from its left; tall: the highest it has been in this window, so few words hang where many did }; head: px under the signs at the top; lift: px from at.y up to where the bubble may begin (over the head, and over
 * what floats there); was: whether it hung over the dragon before, undefined at first.
 * -> { left, top: of the bubble, px; over: it hangs over the dragon (its tip points down); tip: px from the bubble's left }
 */
export function bubblePlace({ at, window, bubble, head, lift, was }) {
    const left = Math.max(EDGE, Math.min(window.width - bubble.width - EDGE, at.x - bubble.words / 2)), lowest = Math.max(head, window.height - bubble.height - EDGE);
    const above = at.y - lift - TIP - bubble.height, over = at.y - lift - TIP - (bubble.tall ?? bubble.height) >= head + (was === false ? SLACK : 0);
    const top = Math.min(lowest, over ? above : Math.max(head, at.y + at.unit * UNDER + TIP));
    return { left: Math.round(left), top: Math.round(top), over, tip: Math.round(Math.max(CORNER, Math.min(bubble.words - CORNER, at.x - left))) };
}

/** Whether a window is one where the words hang at the dragon: wider than high, and not as low as a phone held sideways (there they lie at the thumb). */
export const hangsAtDragon = (width, height) => width > height && height > 480;

/** Whether a window is a phone held sideways: there the words lie in a lower corner (adventure.css has the same numbers). */
export const liesInCorner = (width, height) => width >= 560 && height <= 480;

const MOUTH_UP = 0.8; // tiles from the middle of the dragon's tile up to its mouth
/**
 * Where the tail of words in a lower corner aims: at the dragon's mouth, over them or beside them. A dragon that stands lower, or is not in the window yet, is
 * shown by its side alone: a tail never goes down, over the button. at: as in bubblePlace; words: { left, top, height } in px. -> [x, y], px from their upper left corner
 */
export const mouthFrom = (at, words) => [at.x - words.left, Math.min(at.y - at.unit * MOUTH_UP - words.top, words.height / 2)];

const STAND = { half: 0.6, up: 1.1, down: 0.4, least: 0.2 }; // tiles a thing takes in the picture, from the middle of its tile; so much of it under the words counts

/**
 * The lower corner for the words on a phone held sideways: the right one, at the thumb, unless something of the picture lies under them there and
 * less of it would at the left. boxes: { left, right }, where the words lie in either corner, each { left, top, right, bottom } in px; spots: [{ x, y, unit }] of
 * the dragon and of the things that should stay in sight; was: the corner of the words before, which they only leave for one with fewer things under them,
 * so they do not go to and fro while the picture moves a little. -> 'left' | 'right'
 */
export function cornerFor(boxes, spots, was = null) {
    const under = (box) => spots.reduce((all, { x, y, unit }) => {
        const wide = Math.min(box.right, x + unit * STAND.half) - Math.max(box.left, x - unit * STAND.half);
        const high = Math.min(box.bottom, y + unit * STAND.down) - Math.max(box.top, y - unit * STAND.up);
        return wide > unit * STAND.least && high > unit * STAND.least ? { things: all.things + 1, px: all.px + wide * high } : all;
    }, { things: 0, px: 0 });
    const left = under(boxes.left), right = under(boxes.right);
    if (left.things !== right.things) return left.things < right.things ? 'left' : 'right';
    return was ?? (left.px < right.px ? 'left' : 'right');
}
