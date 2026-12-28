// A dragon of the book that is in the air: its wing beats as ready pictures, moved by css, so flying costs hardly anything. Its shade lies on the ground below it.
import { dragonStripSteps } from '../dragons/canvas.js';
import { element } from './element.js';

const BEATS = 8;
const TALL = 0.8; // so much of the height of its square picture a grown dragon takes (SQUARE in dragons/painted/canvas.js); .book-air in book.css is as much larger than its place

/** options: of dragonStripSteps. turned: it looks to the left. -> { nodes, fit(size: how tall a grown one is, px; high: how far above the ground), destroy() } */
export function createFlier(dragon, { turned, ...options }) {
    const air = element('span', turned ? 'book-air book-air-turned' : 'book-air'), shade = element('span', 'book-air-shade');
    let strip = null, side = 0;
    const drop = () => { if (strip) strip.canvas.width = 0; strip = null; };
    function make() {
        drop();
        const mine = strip = dragonStripSteps(dragon, side, { ...options, action: 'fly', frames: BEATS, shadow: false });
        const paint = () => { // one picture at a time
            if (strip !== mine) return;
            if (mine.next()) { requestAnimationFrame(paint); return; }
            mine.canvas.style.animation = `book-beat ${mine.seconds}s steps(${BEATS}) infinite`;
            air.replaceChildren(mine.canvas);
        };
        requestAnimationFrame(paint);
    }
    return {
        nodes: [shade, air],
        fit(size, high) {
            shade.style.setProperty('--high', `${high.toFixed(1)}px`);
            if (Math.round(size / TALL) === side) return;
            side = Math.round(size / TALL);
            make();
        },
        destroy: drop,
    };
}
