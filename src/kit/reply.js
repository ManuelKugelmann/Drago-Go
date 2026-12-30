// A button with words is what the child says: a balloon as the dragon's, warm in its paper, whose tail points out of the picture. It takes taps on its whole box, however small the balloon in it is.
import { REACH } from './balloon.js';
import { speaks } from './speaks.js';

const OUT = [16, 30]; // px from the middle of its lower edge to where the child is
const LEAST = 14; // so much of the tail is there also where the next answer is nearer: it lies over its edge
const EDGE = 4; // px between its point and the lower edge of the window, the ink among them

/** How far the box is from the lower edge of the window, wherever it is moving just now. */
function overEdge(button) {
    let low = button.offsetHeight;
    for (let node = button; node; node = node.offsetParent) low += node.offsetTop;
    return window.innerHeight - low;
}
/** How far down the tail may hang before it comes to the next answer under it, or to the edge of the window. */
function roomUnder(button) {
    const end = button.offsetTop + button.offsetHeight, x = button.offsetLeft + button.offsetWidth / 2 + OUT[0];
    const under = [...button.parentElement?.children ?? []].filter((one) => one !== button && one.matches('.reply') && one.offsetTop >= end && one.offsetLeft < x && one.offsetLeft + one.offsetWidth > x);
    return Math.max(LEAST, Math.min(OUT[1], (overEdge(button) - EDGE) / REACH, ...under.map((one) => one.offsetTop - end)));
}
/** button: with its words in it, which may change; or a box in which the child writes. secondary: in the plain paper. how, -> as speaks() */
export function reply(button, how) {
    button.classList.add('reply');
    return speaks(button, () => [button.offsetWidth / 2 + OUT[0], button.offsetHeight + roomUnder(button)], how);
}
/** The answers of a question that has its answer now: the right one turns green, the child's own keeps its warm paper, the others step back (speaks.css). */
export function judged(answers, right, own) {
    for (const each of answers) {
        each.disabled = true;
        each.classList.add(each === right ? 'right' : each === own ? 'wrong' : 'other');
    }
}
/** As reply(), for what the child picks inside the dragon's own balloon: without a tail, for a tail would say that the dragon speaks it, and round its whole box, so that several beside each other are of one shape and keep apart. */
export function choice(button) {
    button.classList.add('reply');
    return speaks(button, () => null, { whole: true });
}
