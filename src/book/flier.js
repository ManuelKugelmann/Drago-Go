// A dragon of the book that is in the air: its wing beats as ready pictures, moved by css, so flying costs hardly anything. Its shade lies on the ground below it.
import { dragonStripSteps } from '../dragons/canvas.js';
import { element } from './element.js';
import { penFor } from './press/picture.js';
import { pressReady, printOn, toneOfPicture } from './press/press.js';

const BEATS = 8;
const TALL = 0.6; // so much of the height of its square picture a grown dragon takes (ROOMY in dragons/painted/canvas.js); .book-air in book.css is as much larger than its place

/** options: of dragonStripSteps. turned: it looks to the left. -> { nodes, fit(size: how tall a grown one is, px; high: how far above the ground), destroy() } */
export function createFlier(dragon, { turned, ...options }) {
    const air = element('span', turned ? 'book-air book-air-turned' : 'book-air'), shade = element('span', 'book-air-shade');
    let strip = null, side = 0;
    const drop = () => { if (strip) strip.canvas.width = 0; strip = null; };
    function printed(canvas) { // one after the other: a tail that ends at the edge of its picture shall not reach into the next
        const high = canvas.height, range = toneOfPicture(canvas), [print, one, own] = Array.from({ length: 3 }, (_, n) => Object.assign(element('canvas', ''), { width: n ? high : canvas.width, height: high }));
        for (let n = 0; n < BEATS; n++) {
            const ctx = one.getContext('2d');
            ctx.clearRect(0, 0, high, high);
            ctx.drawImage(canvas, -n * high, 0);
            printOn(own, one, { px: (high / side) * penFor(side * TALL), range });
            print.getContext('2d').drawImage(own, n * high, 0);
        }
        return print;
    }
    function make() {
        drop();
        const mine = strip = dragonStripSteps(dragon, side, { ...options, action: 'fly', frames: BEATS, shadow: false, roomy: true });
        const paint = () => { // one picture at a time
            if (strip !== mine) return;
            if (mine.next()) { requestAnimationFrame(paint); return; }
            pressReady().then(() => { if (strip === mine) show(mine); });
        };
        requestAnimationFrame(paint);
    }
    function show({ canvas, seconds }) {
        const print = printed(canvas);
        print.style.cssText = `${canvas.style.cssText}; animation: book-beat ${seconds}s steps(${BEATS}) infinite`;
        canvas.width = 0;
        air.replaceChildren(print);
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
