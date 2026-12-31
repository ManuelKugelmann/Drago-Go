// Where the live dragon and its bubble lie on the screen, in a meeting and wherever a dragon asks a task.
import { TALL } from './frame.js';

const LIVE_ASPECT = 1.5, FIGURE = 0.85; // the live dragon's canvas, and how much of its height the dragon fills
export const EDGE = 8; // px that stay free around the bubbles
export const TO_HEAD = 0.12; // so far before its feet most of them have their head, times their height
export const TAIL = 12; // px between a bubble and the head below it

/** Hangs what it says beside its face, before its snout. mouth: px, unit: px per world unit (frame.js: closeFrame); foot: so far down it may reach. */
export function hangBeside(bubble, { mouth: [x, y], unit, right, foot }) {
    const wide = bubble.offsetWidth, high = bubble.offsetHeight;
    bubble.style.left = `${Math.min(right - EDGE - wide / 2, x + unit * 0.38 + wide / 2)}px`;
    bubble.style.top = `${Math.min(foot - high, y - unit * 0.12 - high / 2)}px`;
}

/** How far down its canvas the live dragon in `holder` stands, 0 to 1. */
export const floorOf = (holder) => parseFloat(holder.style.getPropertyValue('--dragon-floor')) / 100 || 0.91;

/** The middle of its head over its feet, world units (frame.js: closeFrame). head: of dragons/canvas.js, or null: about where most of them have it. tall: its height, share of a grown one's */
export function faceOf(holder, head, tall) {
    const high = TALL / FIGURE;
    return head ? { x: (head.x - 0.5) * high * LIVE_ASPECT, y: (floorOf(holder) - head.y) * high } : { x: TO_HEAD * TALL * tall, y: 0.8 * TALL * tall };
}

/** Puts the live dragon where the frame (frame.js) has its feet. */
export function standLive(holder, { x, y, unit }) {
    const tall = (TALL * unit) / FIGURE;
    holder.style.width = `${tall * LIVE_ASPECT}px`;
    holder.style.left = `${x - (tall * LIVE_ASPECT) / 2}px`;
    holder.style.top = `${y - tall * floorOf(holder)}px`;
}

/** Hangs the bubble over a dragon, its tail towards the head. x, y: its feet, height: that of a grown one, tall: this one's share of it; top, right: how far the bubble may reach. All px. */
export function hangBubble(bubble, { x, y, height, tall = 1, top, right }) {
    const half = bubble.offsetWidth / 2, middle = Math.max(half + EDGE, Math.min(right - half - EDGE, x));
    bubble.style.left = `${middle}px`;
    bubble.style.setProperty('--tail', `${Math.max(24, Math.min(2 * half - 36, x - middle + half + height * TO_HEAD))}px`);
    bubble.style.setProperty('--mouth-far', `${Math.max(26, Math.min(70, height * 0.3))}`); // kit/speaks.js: the tail of a small dragon's bubble is short
    bubble.style.top = `${Math.max(top, y - height * tall - 10 - bubble.offsetHeight)}px`;
}
