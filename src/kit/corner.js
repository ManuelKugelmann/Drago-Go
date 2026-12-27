// The lower corner of a page, folded over a little when there is a further page: pressed or drawn over, it turns the page (page-turn.js does the turning).
import './corner.css';
import { calm } from '../calm.js';
import { foldOf, outlines, turnsAt, within } from './fold.js';

const REST = [25, 23], LIFTED = [40, 37], MOST = 0.94; // px of its tip; and how much of the edges of the page the fold may take
const DRAG_PX = 8, MOVE_MS = 190;
let made = 0;

/**
 * side: 'left' (back) | 'right' (on), label: what a screen reader says, turn: called when the page is to turn, round: px, as the corners of the page are.
 * -> { node: a button for the page it is laid into (that one is `position: relative`), set({ there }): whether there is a page to turn to }
 */
export function createCorner({ side, label, turn, round = 0 }) {
    const node = document.createElement('button'), to = side === 'left' ? 1 : -1, name = `page-corner-${(made += 1)}`;
    node.type = 'button';
    node.className = 'page-corner';
    node.dataset.side = side;
    node.setAttribute('aria-label', label);
    node.innerHTML = `<svg aria-hidden="true"><linearGradient id="${name}" gradientUnits="userSpaceOnUse"><stop class="dim" offset="0"/><stop class="lit" offset=".22"/><stop class="even" offset=".6"/><stop class="dim" offset="1"/></linearGradient><path class="gone"/><path class="flap" fill="url(#${name})"/><path class="crease"/></svg>`;
    const shade = node.querySelector('linearGradient'), paths = Object.fromEntries(['gone', 'flap', 'crease'].map((part) => [part, node.querySelector(`.${part}`)]));
    let tip = REST, moving = 0, held = null, skip = false, over = false;
    const size = () => [node.offsetParent?.clientWidth || 320, node.offsetParent?.clientHeight || 320];
    const draw = (next) => {
        tip = within(next, size().map((value) => value * MOST));
        for (const [part, d] of Object.entries(outlines(foldOf(tip), to, round))) paths[part].setAttribute('d', d);
        // from its fold to its tip
        for (const [key, value] of Object.entries({ x1: (tip[0] / 2) * to, y1: -tip[1] / 2, x2: tip[0] * to, y2: -tip[1] })) shade.setAttribute(key, value.toFixed(1));
    };
    const go = (goal) => {
        cancelAnimationFrame(moving);
        if (calm()) return draw(goal);
        const from = tip, begin = performance.now(), step = (now) => {
            const share = Math.min(1, Math.max(0, (now - begin) / MOVE_MS)), eased = 1 - (1 - share) ** 3;
            draw(from.map((value, i) => value + (goal[i] - value) * eased));
            if (share < 1 && node.isConnected) moving = requestAnimationFrame(step);
        };
        moving = requestAnimationFrame(step);
    };
    const rest = () => go(over || node.matches(':focus-visible') ? LIFTED : REST);
    node.addEventListener('pointerenter', () => { over = true; if (!held) rest(); });
    node.addEventListener('pointerleave', () => { over = false; if (!held) rest(); });
    node.addEventListener('focus', rest);
    node.addEventListener('blur', rest);
    node.addEventListener('pointerdown', (event) => {
        event.stopPropagation(); // the page under it is not wiped as well
        if (!event.isPrimary || event.button) return;
        held = { x: event.clientX, y: event.clientY, drawn: false };
        node.setPointerCapture(event.pointerId);
        go(LIFTED);
    });
    node.addEventListener('pointermove', (event) => {
        if (!held || !event.isPrimary) return;
        const into = (event.clientX - held.x) * to, up = held.y - event.clientY;
        held.drawn ||= Math.hypot(into, up) > DRAG_PX;
        if (held.drawn && !calm()) { cancelAnimationFrame(moving); draw([LIFTED[0] + into, LIFTED[1] + up]); }
        held.far = LIFTED[0] + into;
    });
    const letGo = (event) => {
        if (!held || !event.isPrimary) return;
        const { drawn, far } = held;
        held = null;
        over = over && event.pointerType === 'mouse';
        rest();
        if (!drawn) return;
        skip = true; // the click that ends a drag is none
        setTimeout(() => { skip = false; }, 0);
        if (event.type === 'pointerup' && turnsAt([far], size()[0])) turn();
    };
    node.addEventListener('pointerup', letGo);
    node.addEventListener('pointercancel', letGo);
    node.addEventListener('click', (event) => { event.stopPropagation(); if (!skip) turn(); });
    draw(REST);
    return { node, set({ there }) { node.disabled = !there; } };
}
