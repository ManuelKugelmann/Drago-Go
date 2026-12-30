// Where the live dragon and its bubble lie on the screen, in a meeting and wherever a dragon asks a task.
import { TALL } from './frame.js';

const LIVE_ASPECT = 1.5, FIGURE = 0.85; // the live dragon's canvas, and how much of its height the dragon fills
export const EDGE = 8; // px that stay free around the bubbles
export const TAIL = 12; // px between a bubble and the head below it

/** How far down its canvas the live dragon in `holder` stands, 0 to 1. */
export const floorOf = (holder) => parseFloat(holder.style.getPropertyValue('--dragon-floor')) / 100 || 0.91;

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
    bubble.style.setProperty('--tail', `${Math.max(24, Math.min(2 * half - 36, x - middle + half + height * 0.12))}px`);
    bubble.style.setProperty('--mouth-far', `${Math.max(26, Math.min(70, height * 0.3))}`); // kit/speaks.js: the tail of a small dragon's bubble is short
    bubble.style.top = `${Math.max(top, y - height * tall - 10 - bubble.offsetHeight)}px`;
}
