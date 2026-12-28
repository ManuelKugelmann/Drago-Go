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
