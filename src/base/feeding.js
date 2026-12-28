// A berry on its way to a dragon: it flies in an arc from the basket or the child's finger to the
// ground in front of the dragon's mouth, and little hearts rise when the dragon has got it.
import { calm } from '../calm.js';
import './feeding.css';
import { element } from './dom.js';
import { thingSvg } from './things.js';

const FLIGHT_MS = 520;
const HEARTS = 4;
/** Where the rig puts its food, as shares of the live dragon's picture. */
const PLATE = { x: 0.84, y: 0.8 };
const HEART = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20C4 14 1 10 1 6.5A5.5 5.5 0 0 1 12 4.5A5.5 5.5 0 0 1 23 6.5C23 10 20 14 12 20Z" fill="#c9584f" stroke="#8c3a36" stroke-width="1.2" stroke-linejoin="round"/><path d="M4 7.5a3 3 0 0 1 3-3" fill="none" stroke="#f0b3a4" stroke-width="1.6" stroke-linecap="round"/></svg>';


/** The middle of an element on the screen: { x, y }. */
export function middleOf(node) {
    const box = node.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

/** screen: the home. from: { x, y } on the screen. stand: the box of the live dragon. Resolves when the berry has landed. */
export function throwBerry(screen, from, stand, thing) {
    const box = stand.getBoundingClientRect();
    return flyBerry(screen, from, { x: box.left + box.width * PLATE.x, y: box.top + box.height * PLATE.y }, { thing });
}

/** A berry flies over the screen in a bow, from and to: { x, y }. delay: ms before it sets off; thing: what it is (things.js), or picture: the element that flies. Resolves when it has landed. */
export async function flyBerry(screen, from, to, { delay = 0, thing = 'berry', picture = null } = {}) {
    if (calm()) return;
    const berry = element('span', 'base-carried');
    if (picture) berry.append(picture); else berry.innerHTML = thingSvg(thing);
    berry.style.left = `${from.x}px`;
    berry.style.top = `${from.y}px`;
    screen.append(berry);
    const top = Math.min(0, to.y - from.y) - 46;
    const flight = berry.animate([
        { transform: 'none', easing: 'ease-out' },
        { transform: `translate(${(to.x - from.x) / 2}px, ${top}px) rotate(-14deg) scale(1.1)`, easing: 'ease-in' },
        { transform: `translate(${to.x - from.x}px, ${to.y - from.y}px) rotate(10deg) scale(0.75)` },
    ], { duration: FLIGHT_MS, delay, fill: 'backwards' });
    await flight.finished.catch(() => {});
    berry.remove();
}

/** Hearts rise from the dragon in `stand`. */
export function showHearts(stand) {
    if (calm()) return;
    for (let i = 0; i < HEARTS; i++) {
        const heart = element('span', 'base-heart');
        heart.innerHTML = HEART;
        heart.style.cssText = `left:${28 + i * 15}%;animation-delay:${i * 0.22}s;--sway:${i % 2 ? 9 : -9}px`;
        heart.addEventListener('animationend', () => heart.remove());
        stand.append(heart);
    }
}
