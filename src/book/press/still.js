// A dragon in the book is a still picture, as somebody drew it from nature (owner, 2027-01-01): it is drawn once from its 3D form, in the middle of what it likes to do, and printed.
import { calm } from '../../calm.js';
import { dragonImage, dragonStripSteps, showsForm, soonestStill, stillPainted } from '../../dragons/canvas.js';
import { element } from '../element.js';
import { penFor, sharp } from './picture.js';
import { pressReady, printOn } from './press.js';

const TALL = 0.6; // so much of the height of its square picture a grown dragon takes (ROOMY in dragons/painted/canvas.js); .book-print-dragon in book.css is as much larger than its place
const COMES = 260; // ms in which it comes into sight
const WAITS = 3000; // ms its form is waited for, then a picture of its kind stands there until that is ready

/** Its painting with the wings spread, for one whose form cannot be made: what stands in for that would stand upright in the air. */
function painted(dragon, side, { facing, plate, ...options }) {
    const strip = dragonStripSteps(dragon, side, { ...options, frames: 1, action: 'fly', solid: false });
    strip.canvas.classList.toggle('book-print-turned', facing === 'left');
    return new Promise((ready) => { const next = () => (strip.next() ? requestAnimationFrame(next) : ready(strip.canvas)); next(); });
}

/** options: of dragonImage(). -> { node, fit(size: how tall a grown one is, px), destroy() } */
export function createStill(dragon, options) {
    const node = element('span', 'book-print-dragon'), { flies } = options.plate;
    let side = 0, drawn = null;
    const drop = () => { if (drawn) drawn.width = 0; drawn = null; };
    function show(picture, size, mine) {
        if (drawn !== mine || !picture.width) return;
        const pixels = Math.round(side * sharp()), print = Object.assign(element('canvas', picture.className), { width: pixels, height: pixels }), before = node.lastChild;
        printOn(print, picture, { px: sharp() * penFor(size) });
        node.append(print);
        const gone = () => before?.remove();
        if (calm()) gone(); else print.animate({ opacity: [0, 1] }, COMES).finished.then(gone, gone);
    }
    async function draw(size, mine, how) {
        const first = flies ? null : await soonestStill(mine);
        await pressReady();
        if (first) show(first, size, mine);
        await stillPainted(mine);
        if (drawn !== mine) return;
        if (flies && !showsForm(mine)) show(await painted(dragon, side, how), size, mine);
        else if (first !== mine) show(mine, size, mine);
        drop();
    }
    return {
        node,
        fit(size) {
            if (Math.round(size / TALL) === side) return;
            side = Math.round(size / TALL);
            drop();
            const how = { ...options, shadow: false, roomy: true };
            drawn = dragonImage(dragon, side, { ...how, patient: WAITS });
            draw(size, drawn, how).catch((error) => { console.warn(error); node.append(element('span', '')); }); // its name is there all the same
        },
        destroy: drop,
    };
}
