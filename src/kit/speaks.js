// Lays an inked balloon (balloon.js) behind the words of a box and keeps it there when their number, or the place of whoever speaks, changes.
import './speaks.css';
import { balloon } from './balloon.js';

const AWAY = 62; // px from the edge to the mouth, where only the side is known and the box does not say it (--mouth-far)

/** Where the box's own tail (::after, a small square on its edge) points: [x, y] from its upper left corner; null: it has none now. */
function tailOf(node, wide, high) {
    const style = getComputedStyle(node, '::after');
    if (style.content === 'none' || style.display === 'none') return null;
    const [x, y] = [parseFloat(style.left) + parseFloat(style.width) / 2, parseFloat(style.top) + parseFloat(style.height) / 2];
    if (!Number.isFinite(x + y)) return null;
    const far = parseFloat(getComputedStyle(node).getPropertyValue('--mouth-far')) || AWAY, sides = [[high - y, [x, high + far]], [y, [x, -far]], [wide - x, [wide + far, y]], [x, [-far, y]]];
    return sides.sort((a, b) => a[0] - b[0])[0][1];
}

/** node: a placed box with its words in a child. mouthOf(): where the mouth is, [x, y] px from the box's upper left corner; without it the tail goes where the style sheet has one. -> { again(): look anew, stop() } */
export function speaks(node, mouthOf = null) {
    let drawn = '';
    const draw = () => {
        const wide = node.offsetWidth, high = node.offsetHeight;
        if (!wide || !high) return;
        const mouth = (mouthOf ? mouthOf() : tailOf(node, wide, high))?.map(Math.round) ?? null, key = `${wide} ${high} ${mouth}`, old = node.querySelector(':scope > .balloon');
        if (old && key === drawn) return; // a screen that sets new words may have taken it away
        drawn = key;
        old?.remove();
        node.insertAdjacentHTML('beforeend', balloon(wide, high, { mouth }));
    };
    const size = new ResizeObserver(draw), moved = new MutationObserver(draw);
    node.classList.add('speaks');
    size.observe(node, { box: 'border-box' });
    moved.observe(node, { childList: true, attributes: true, attributeFilter: ['style', 'class'] });
    return { again: draw, stop() { size.disconnect(); moved.disconnect(); } };
}
