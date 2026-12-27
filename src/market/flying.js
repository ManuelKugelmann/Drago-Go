// What is sold or bought flies from one place to the other.
import { calm } from '../calm.js';
import { thingPicture } from '../clear/material.js';

const MS = 620, APART = 80;

/** art: of one piece; from, to: boxes on the page. */
export function flyGoods(host, art, many, from, to) {
    if (calm()) return;
    const own = host.getBoundingClientRect(), middle = ({ x, y, width, height }) => [x + width / 2 - own.x, y + height / 2 - own.y], [ax, ay] = middle(from), [bx, by] = middle(to);
    for (let i = 0; i < many; i++) {
        const piece = thingPicture(art, 'market-flies'), aside = (i - (many - 1) / 2) * 22;
        piece.style.cssText = `left:${ax + aside}px;top:${ay}px`;
        host.append(piece);
        piece.animate([{ translate: '0 0', opacity: 0 }, { translate: `${(bx - ax) * 0.4}px ${(by - ay) * 0.5 - 50}px`, opacity: 1, offset: 0.45 }, { translate: `${bx - ax - aside}px ${by - ay}px`, scale: '0.6', opacity: 1 }], { duration: MS, delay: i * APART, easing: 'ease-in-out', fill: 'both' })
            .finished.catch(() => {}).then(() => piece.remove());
    }
}
