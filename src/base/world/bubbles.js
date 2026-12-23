// What a dragon would like: each thing itself lies before it and can be tapped, a few words at its foot.
import './bubbles.css';
import { wishLine } from '../../data/wishes.js';
import { element } from '../dom.js';
import { wishSvg } from '../things.js';

const EDGE = 8; // px that stay free under the words
const WORD_EDGE = 3; // px between a word and the rim of its bubble

/** wishes: [{ kind, id?, name? }]. onWish(wish, button). -> one button for each */
export function wishBubbles(wishes, onWish) {
    return wishes.map((wish) => {
        const one = element('button', 'world-wish'), line = wishLine(wish);
        one.type = 'button';
        one.innerHTML = wishSvg(wish);
        one.append(element('span', '', line));
        one.addEventListener('click', () => onWish(wish, one));
        return one;
    });
}

/** How far down the row lies when it is beside a dragon whose feet are at y: the things stand on the same ground, their words below. high: of the screen. All px. */
export function besideTop(row, y, high) {
    const picture = row.querySelector('svg');
    return Math.max(EDGE, Math.min(y - (picture?.getBoundingClientRect().height ?? 0), high - row.offsetHeight - EDGE));
}

// A long word in large letters is wider than its bubble on a small phone: then that bubble's letters are a little smaller.
export function fitWords(row) {
    const spans = [...row.children].map((one) => one.querySelector('span'));
    for (const span of spans) span.style.fontSize = '';
    const shares = spans.map((span) => (span.parentElement.clientWidth - 2 * WORD_EDGE) / span.offsetWidth);
    spans.forEach((span, i) => { if (shares[i] < 1) span.style.fontSize = `${shares[i]}em`; });
}
