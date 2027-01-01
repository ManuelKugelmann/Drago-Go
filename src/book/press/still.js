// A dragon in the book is a still picture, as somebody drew it from nature (owner, 2027-01-01): it is drawn once from its 3D form, in the middle of what it likes to do, and printed.
import { calm } from '../../calm.js';
import { dragonImage, soonestStill, stillPainted } from '../../dragons/canvas.js';
import { element } from '../element.js';
import { penFor, sharp } from './picture.js';
import { pressReady, printOn } from './press.js';

const TALL = 0.6; // so much of the height of its square picture a grown dragon takes (ROOMY in dragons/painted/canvas.js); .book-print-dragon in book.css is as much larger than its place
const COMES = 260; // ms in which it comes into sight

/** options: of dragonImage(). -> { node, fit(size: how tall a grown one is, px), destroy() } */
export function createStill(dragon, options) {
    const node = element('span', 'book-print-dragon');
    let side = 0, drawn = null;
    const drop = () => { if (drawn) drawn.width = 0; drawn = null; };
    function show(picture, size, mine) {
        if (drawn !== mine || !picture.width) return;
        const pixels = Math.round(side * sharp()), print = Object.assign(element('canvas', ''), { width: pixels, height: pixels }), before = node.lastChild;
        printOn(print, picture, { px: sharp() * penFor(size) });
        node.append(print);
        const gone = () => before?.remove();
        if (calm()) gone(); else print.animate({ opacity: [0, 1] }, COMES).finished.then(gone, gone);
    }
    return {
        node,
        fit(size) {
            if (Math.round(size / TALL) === side) return;
            side = Math.round(size / TALL);
            drop();
            const mine = drawn = dragonImage(dragon, side, { ...options, shadow: false, roomy: true, patient: true });
            Promise.all([soonestStill(mine), pressReady()]).then(([first]) => {
                show(first, size, mine);
                return stillPainted(mine).then(() => { if (first !== mine) show(mine, size, mine); if (drawn === mine) drop(); });
            });
        },
        destroy: drop,
    };
}
