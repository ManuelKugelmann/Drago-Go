// The board with the question: it stands on two posts in the shore, directly over the pile, so what is asked and what
// answers it are seen in one glance. It is as wide as the longest sum of the round from the start and never grows.
import { boardOver, picture } from './art.js';
import { INK, TIMBER } from './themes.js';
import { FONT } from './timber.js';

const EDGE = 15; // px of the board beside its writing, on each side
const WRITING = 0.66, LEAST_WIDE = 96; // the writing at the most, of the board's height; px a board is wide at the least
const POSTS = [0.14, 0.86], POST_WIDE = 7; // where the posts stand, of its width
const GOLDEN = '#f3b53c'; // a board without its painting whose sum is complete

/**
 * The board for these sums in its room (view.panel.sign): { x, y, w, h, post, size }, size = px of the writing. The longest
 * sum fits; where the room is too narrow for it, all sums are written smaller. left: it begins where the room begins,
 * else it stands in the middle. Leaves the font set.
 */
export function fitSign(ctx, room, sums, left = false) {
    const full = Math.round(room.h * WRITING);
    ctx.font = `800 ${full}px ${FONT}`;
    const widest = Math.max(...sums.map((sum) => ctx.measureText(sum).width));
    const size = Math.min(full, Math.floor(((full * (room.w - 2 * EDGE)) / widest) * 10) / 10);
    const w = Math.min(room.w, Math.max(LEAST_WIDE, Math.ceil((widest * size) / full) + 2 * EDGE));
    return { ...room, x: left ? room.x : room.x + (room.w - w) / 2, w, size };
}

/** done: the sum is complete, the board is golden. */
export function drawSign(ctx, { x, y, w, h, post, size }, text, done) {
    for (const share of POSTS) {
        const at = x + w * share;
        ctx.beginPath();
        ctx.ellipse(at + 4, y + h + post, 10, 3, 0, 0, Math.PI * 2); // the shadow the post throws on the ground
        ctx.fillStyle = 'rgb(40 30 20 / 0.24)';
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(at - POST_WIDE / 2, y + h - 8, POST_WIDE, post + 8, 2);
        ctx.fillStyle = TIMBER.dark;
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = TIMBER.line;
        ctx.stroke();
    }
    const painted = picture(done ? 'kit/key-pick' : 'kit/board');
    if (painted) boardOver(ctx, painted, 60, Math.min(15, h / 2 - 1), [x, y, w, h]);
    else {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 9);
        ctx.fillStyle = done ? GOLDEN : TIMBER.main;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = TIMBER.line;
        ctx.stroke();
    }
    ctx.font = `800 ${size}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = INK;
    ctx.fillText(text, x + w / 2, y + h / 2);
}
