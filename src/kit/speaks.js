// Lays an inked balloon (balloon.js) behind the words of a box and keeps it there when their number, or the place of whoever speaks, changes.
import './speaks.css';
import { around, balloon, mouthAt } from './balloon.js';

const AWAY = 62; // px from the edge to the mouth, where only the side is known and the box does not say it (--mouth-far)

const told = (node, name) => parseFloat(getComputedStyle(node).getPropertyValue(name)) || undefined;

/** Where the box's own tail (::after, a small square on its edge) points: [x, y] from its upper left corner; null: it has none now. */
function tailOf(node, wide, high) {
    const style = getComputedStyle(node, '::after');
    if (style.content === 'none' || style.display === 'none') return null;
    const [x, y] = [parseFloat(style.left) + parseFloat(style.width) / 2, parseFloat(style.top) + parseFloat(style.height) / 2];
    if (!Number.isFinite(x + y)) return null;
    const far = told(node, '--mouth-far') ?? AWAY, sides = [[high - y, [x, high + far]], [y, [x, -far]], [wide - x, [wide + far, y]], [x, [-far, y]]];
    return sides.sort((a, b) => a[0] - b[0])[0][1];
}

const THINGS = 'svg, img, canvas, button, input, .money, .reply'; // what stands between words

/** Every line of the words in the box, and every thing among them, [left, top, right, bottom], px from its upper left corner; also while the box, or a thing in it, pops up and is smaller than it will be. */
function linesOf(node, wide) {
    const box = node.getBoundingClientRect(), scale = box.width / wide || 1, lines = [], range = document.createRange();
    const add = ({ left, top, right, bottom }) => { if (right > left && bottom > top) lines.push([left - box.left, top - box.top, right - box.left, bottom - box.top].map((v) => v / scale)); };
    const grown = (one) => { // SVG has no size of that kind and stays as it is
        const { left, top, right, bottom } = one.getBoundingClientRect(), x = Math.max(0, (one.offsetWidth ?? 0) * scale - (right - left)) / 2, y = Math.max(0, (one.offsetHeight ?? 0) * scale - (bottom - top)) / 2;
        return { left: left - x, top: top - y, right: right + x, bottom: bottom + y };
    };
    const walk = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, (one) => {
        if (one.nodeType === Node.TEXT_NODE) return one.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        return one.matches('.balloon') ? NodeFilter.FILTER_REJECT : one.matches(THINGS) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    });
    while (walk.nextNode()) {
        if (walk.currentNode.nodeType === Node.ELEMENT_NODE) { for (const one of [walk.currentNode, ...walk.currentNode.querySelectorAll('text')]) add(grown(one)); continue; } // the words of a drawing may stand beside it
        range.selectNodeContents(walk.currentNode);
        for (const line of range.getClientRects()) add(line);
    }
    return lines;
}

/** How tall the dragon in this box is beside a grown one (dragons/painted/canvas.js); 1: it has none, or only a still picture. */
export const tallIn = (box) => Number(box?.querySelector('canvas[data-tall]')?.dataset.tall) || 1;
const facesIn = (box) => Number(box.querySelector('canvas[data-faces]')?.dataset.faces ?? 1);

/** Where the mouth of the dragon in this box is, [x, y] px from the upper left corner of its words; undefined while there is no picture of it. */
export function mouthIn(box, words) {
    const dragon = box?.querySelector('canvas')?.getBoundingClientRect(), from = words.getBoundingClientRect();
    if (!dragon) return undefined;
    const [x, y] = mouthAt(tallIn(box), facesIn(box));
    return [dragon.left + dragon.width * x - from.left, dragon.top + dragon.height * y - from.top];
}

/** node: a placed box with its words in a child. mouthOf(): where the mouth is, [x, y] px from the box's upper left corner, null: no tail; without it, or where it says undefined, the tail goes where the style sheet has one.
 * The balloon is drawn round the words themselves, so they stand in its middle, however large the box is (balloon.js, around). The style sheet may say --mouth-far.
 * whole: round the whole box instead, whose size stays while the words in it change. -> { again(): look anew, stop(): for a box that goes on without it; one that is taken away needs nothing } */
export function speaks(node, mouthOf = null, { whole = false } = {}) {
    let drawn = '';
    const draw = () => {
        const wide = node.offsetWidth, high = node.offsetHeight;
        if (!wide || !high) return;
        const lines = whole ? [] : linesOf(node, wide);
        if (!node.textContent || (!whole && !lines.length)) { drawn = ''; node.querySelector(':scope > .balloon')?.remove(); return; } // nothing is said, or it is not seen
        const at = mouthOf?.(), mouth = (at === undefined ? tailOf(node, wide, high) : at)?.map(Math.round) ?? null, { x, y, full, ...size } = around(lines, wide, high);
        const [left, top, broad, tall] = [x, y, size.wide, size.high].map(Math.round), key = [left, top, broad, tall, full, mouth].join(' '), old = node.querySelector(':scope > .balloon');
        if (old && key === drawn) return; // a screen that sets new words may have taken it away
        drawn = key;
        old?.remove();
        node.insertAdjacentHTML('beforeend', balloon(broad, tall, { mouth: mouth && [mouth[0] - left, mouth[1] - top], full }));
        Object.assign(node.lastElementChild.style, { left: `${left - node.clientLeft}px`, top: `${top - node.clientTop}px` }); // the box may have an edge, though it is not seen
    };
    const size = new ResizeObserver(draw), moved = new MutationObserver(draw), said = new MutationObserver(draw);
    node.classList.add('speaks');
    size.observe(node, { box: 'border-box' });
    moved.observe(node, { attributes: true, attributeFilter: ['style', 'class', 'data-narrow'] });
    said.observe(node, { childList: true, characterData: true, subtree: true });
    return { again: draw, stop() { size.disconnect(); moved.disconnect(); said.disconnect(); } };
}
