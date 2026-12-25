// A berry can be taken out of the basket with a finger and put down or thrown somewhere. What it does not reach, it comes back from.
import { calm } from '../calm.js';
import './feeding.css';
import { element } from './dom.js';
import { thrownPath } from './flick.js';
import { thingSvg } from './things.js';

const DRAG_START = 10; // px a finger moves before a tap on the basket becomes carrying a berry
const BACK_MS = 260, CLICK_MS = 60;

/**
 * basket: the basket's button. thing() -> what is taken out of it (things.js). screen: where the carried berry is shown. canCarry() -> whether a berry can be taken now.
 * at(x, y) -> who is there on the screen, or null. give(who, from): that one gets it; from: { x, y } where the finger let it go.
 * lay(point): the ground takes it where it falls -> true, or it comes back; without it, it always does. missed(): it reached nobody. taken(yes): a berry is out of the basket, or back in it. over(who): the finger holds it over somebody, or over nobody (null).
 */
export function carryBerries(basket, { screen, thing = () => 'berry', canCarry, at, give, lay, missed, taken, over }) {
    let trail = null, berry = null, carried = false, held = null;
    const point = (event) => ({ x: event.clientX, y: event.clientY, t: event.timeStamp });
    const holdOver = (who) => { if (who !== held) over?.(held = who); };
    basket.addEventListener('pointerdown', (event) => {
        carried = false;
        if (!canCarry()) return;
        trail = [point(event)];
        try { basket.setPointerCapture(event.pointerId); } catch { /* a pointer that is already gone */ }
    });
    basket.addEventListener('pointermove', (event) => {
        if (!trail) return;
        const here = point(event);
        if (!berry && Math.hypot(here.x - trail[0].x, here.y - trail[0].y) > DRAG_START) {
            berry = element('span', 'base-carried');
            berry.innerHTML = thingSvg(thing());
            screen.append(berry);
            taken?.(true);
        }
        trail.push(here);
        if (!berry) return;
        berry.style.left = `${here.x}px`;
        berry.style.top = `${here.y}px`;
        holdOver(at(here.x, here.y));
    });
    async function back(flying, from) {
        const box = basket.getBoundingClientRect();
        if (!calm() && box.width) await flying.animate([{ transform: 'none' }, { transform: `translate(${box.left + box.width / 2 - from.x}px, ${box.top + box.height / 2 - from.y}px) scale(0.8)` }], { duration: BACK_MS, easing: 'ease-in' }).finished.catch(() => {});
        flying.remove();
        taken?.(false);
    }
    const drop = (event) => {
        if (berry) {
            const way = event.type === 'pointerup' ? thrownPath([...trail, point(event)]) : [], who = way.map(({ x, y }) => at(x, y)).find(Boolean), from = trail.at(-1);
            carried = true;
            setTimeout(() => { carried = false; }, CLICK_MS); // where the browser sends none
            holdOver(null);
            if (who) { berry.remove(); give(who, from); } else if (way.length && lay?.(way.at(-1), from)) berry.remove(); else { back(berry, from); if (way.length) missed?.(); }
        }
        trail = berry = null;
    };
    for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) basket.addEventListener(end, drop);
    // the click that ends a carry is not a tap on the basket
    basket.addEventListener('click', (event) => { if (carried) { carried = false; event.stopImmediatePropagation(); } }, true);
}

/** Whether a point of the screen is on an element, or so near to it that it was meant. */
export function isOn(node, x, y, around = 0) {
    const box = node.getBoundingClientRect();
    return x > box.left - around && x < box.right + around && y > box.top - around && y < box.bottom + around;
}
