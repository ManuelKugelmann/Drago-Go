// Lists are pages of a book: nothing scrolls, the page is turned. How many things go on a page, and the turning itself.
import './page-turn.css';
import { calm } from './calm.js';
import { createCorner } from './kit/corner.js';

const TURN_MS = 420, SWIPE_PX = 45;

/** groups: lists of things that never share a page; rows: how many fit on one. -> [{ group, items, part, of: pages of this group }] */
export const leaves = (groups, rows) => groups.flatMap((items, group) => {
    const of = Math.ceil(items.length / rows);
    return Array.from({ length: of }, (_, part) => ({ group, items: items.slice(part * rows, (part + 1) * rows), part, of }));
});

/** How many lines a page is ruled for when at most `fit` go on it: no more than it takes for as few pages as can be, but `fewest` where they fit. lengths: of the lists. */
export function rowsFor(lengths, fit, fewest = 1) {
    const pages = (rows) => lengths.reduce((all, length) => all + Math.ceil(length / rows), 0);
    let rows = Math.min(fit, fewest);
    while (pages(rows) > pages(fit)) rows += 1;
    return rows;
}

/**
 * Text that runs on over pages. heights: of its pieces, one below the other; room: height of a page; heads: which pieces are headings (true), they never
 * stand alone at the lower end. A piece that is higher than a page gets one for itself. -> [[index of the first piece, index after the last], ...]
 */
export function runOn(heights, room, heads = []) {
    const pages = [];
    let first = 0, used = 0;
    const end = (index) => { pages.push([first, index]); first = index; used = 0; };
    for (let index = 0; index < heights.length; index++) {
        const needs = heights[index] + (heads[index] ? heights[index + 1] ?? 0 : 0);
        if (index > first && used + needs > room) end(index);
        used += heights[index];
    }
    end(heights.length);
    return pages;
}

const FLAT = { transform: 'perspective(900px) rotateY(0)' }, OVER = { transform: 'perspective(900px) rotateY(-96deg)' };
/** The motion of a page that is turned. forward: it goes over to the left, else it comes back from there. -> a promise: it lies */
export function flip(page, forward) {
    page.classList.add('page-turning');
    return page.animate(forward ? [FLAT, OVER] : [OVER, FLAT], { duration: TURN_MS, easing: forward ? 'ease-in' : 'ease-out' }).finished.catch(() => {}).then(() => page.classList.remove('page-turning'));
}

/** Turns a page: change() writes the next one on it. forward: the old one goes over to the left; else the one before comes back from there. */
export function turnPage(page, forward, change) {
    if (calm()) return change();
    const old = page.cloneNode(true), flying = forward ? old : page;
    old.inert = true;
    old.setAttribute('aria-hidden', 'true');
    if (forward) page.after(old); else page.before(old);
    change();
    flip(flying, forward).then(() => old.remove());
}

/** The lower corners of a page, folded over where there is one more: they turn it, turn(forward). page: what they lie in, it is `position: relative` or absolute. -> show(at, of): which page of how many is open */
export function cornersOf(page, turn) {
    const back = createCorner({ side: 'left', label: 'Eine Seite zurück', turn: () => turn(false) }), on = createCorner({ side: 'right', label: 'Nächste Seite', turn: () => turn(true) });
    page.append(back.node, on.node);
    return (at, of) => { back.set({ there: at > 0 }); on.set({ there: at < of - 1 }); };
}

/** A finger that wipes over the page turns it, too: turn(forward). The tap that would end it does not count. */
export function wipeToTurn(page, turn) {
    let from = null;
    page.classList.add('page-wiped');
    page.addEventListener('pointerdown', (event) => { from = event.isPrimary ? [event.clientX, event.clientY] : null; });
    page.addEventListener('pointerup', (event) => {
        if (!from) return;
        const right = event.clientX - from[0], down = event.clientY - from[1];
        from = null;
        if (Math.abs(right) < SWIPE_PX || Math.abs(right) < Math.abs(down) * 1.5) return;
        const end = (click) => { click.stopPropagation(); click.preventDefault(); };
        page.addEventListener('click', end, { capture: true, once: true });
        setTimeout(() => page.removeEventListener('click', end, { capture: true }), 0);
        turn(right < 0);
    });
}
