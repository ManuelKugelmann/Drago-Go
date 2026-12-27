// A ribbon that hangs over a nail: undyed and untied, or knotted in its colour because the dragon wears one. Tapped, the child ties it round the dragon's neck or takes it off (care/favourites.js).
import './ribbon.css';
import { RIBBONS, RIBBON_TEXT } from '../data/ribbons.js';

const CLOTH = '<path class="ribbon-back" d="M22 15C15 24 13 33 10 45l6-3 4 5c2-11 5-20 6-30z"/><path class="ribbon-front" d="M26 15c5 10 9 18 13 28l-6-1-3 5c-4-11-7-20-8-31z"/>';
const KNOT = '<path class="ribbon-front" d="M23 14C16 6 8 7 7 12s7 8 16 5zM25 14c7-8 15-7 16-2s-7 8-16 5z"/><path class="ribbon-knot" d="M19 11q5-3 10 0l1 7q-6 4-12 0z"/>';
const OVER = '<path class="ribbon-knot" d="M19 12q5-4 10 0l-1 6q-4-3-8 0z"/>';

/** friend: whose. onTie(): -> whether it wears one now (a promise). -> { node: a button } */
export function createRibbon(friend, onTie) {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'ribbon';
    node.style.setProperty('--ribbon', RIBBONS[friend.category] ?? RIBBONS.forest);
    const show = (tied) => {
        node.classList.toggle('ribbon-tied', tied);
        node.setAttribute('aria-pressed', String(tied));
        node.setAttribute('aria-label', RIBBON_TEXT.label(friend.name, tied));
        node.innerHTML = `<svg viewBox="0 0 48 52" aria-hidden="true">${CLOTH}${tied ? KNOT : OVER}<circle class="ribbon-nail" cx="24" cy="9" r="2.4"/></svg>`;
    };
    show(Boolean(friend.ribbon));
    node.addEventListener('click', async (event) => { event.stopPropagation(); show(await onTie()); });
    return { node };
}
