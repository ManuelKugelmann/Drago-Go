// A bridge of planks as it is seen from the side: the planks lie end to end, so they can be counted, with a rail behind them. Drawn, in the colours of its look.
import { CELL_PX as CELL, LOOKS } from '../data/land.js';
import { LAND_THINGS } from '../data/landThings.js';

const SHARP = 2; // px of the drawing for one px of the land
const POST = 9, RAIL = 8, BAR = 6, IN = 5; // px: a post is so wide, the hand rail and the bar under it so high; the first post stands so far in from the end
const LIGHT = '#ffffff47', SHADE = '#3a220f38'; // on the upper edge of a piece of wood, and on its lower one
/** Wood has a light edge above and a dark one below: lying pieces along their length, standing ones along their right side. */
function rounded(pen, x, y, wide, high) {
    const lies = wide >= high;
    pen.fillStyle = LIGHT;
    pen.fillRect(x + 2, y + 1.5, lies ? wide - 4 : 2, lies ? 2 : high - 3);
    pen.fillStyle = SHADE;
    if (lies) pen.fillRect(x + 1, y + high * 0.62, wide - 2, high * 0.38 - 0.5); else pen.fillRect(x + wide * 0.6, y + 1, wide * 0.4 - 0.5, high - 2);
}

/** kind: a thing laid out of planks (data/landThings.js); wide: cells it is long; colors: [fill, rim] of its rail. -> a canvas, all of the bridge */
export function drawBridge(kind, wide, [fill, rim]) {
    const { tall, plank } = LAND_THINGS[kind], long = wide * CELL, deck = plank.thick * 2 * CELL, high = tall * 2 * CELL + deck, each = plank.long * CELL;
    const canvas = Object.assign(document.createElement('canvas'), { width: long * SHARP, height: Math.ceil(high) * SHARP }), pen = canvas.getContext('2d');
    const top = high - deck, wood = LOOKS.plank;
    pen.scale(SHARP, SHARP);
    pen.lineWidth = 1.8;
    pen.lineJoin = 'round';
    const beam = (x, y, w, h) => { pen.fillStyle = fill; pen.strokeStyle = rim; pen.beginPath(); pen.roundRect(x, y, w, h, 2); pen.fill(); pen.stroke(); rounded(pen, x, y, w, h); };
    beam(IN - 3, top * 0.48, long - 2 * IN + 6, BAR);
    for (let x = 0; x <= long; x += each) beam(Math.max(IN, Math.min(long - IN - POST, x - POST / 2)), 5, POST, top - 4); // a post at both ends and where two planks meet
    beam(1, 1, long - 2, RAIL);
    for (let x = 0; x < long; x += each) { // the planks, end to end
        pen.fillStyle = wood.fill;
        pen.strokeStyle = wood.rim;
        pen.beginPath();
        pen.roundRect(x + 1, top, each - 2, deck - 1, 1.5);
        pen.fill();
        pen.stroke();
        rounded(pen, x + 1, top, each - 2, deck - 1);
        pen.fillStyle = wood.marks;
        for (const at of [0.22, 0.61]) pen.fillRect(x + each * at, top + deck * 0.4, each * 0.17, 1.2);
    }
    return canvas;
}
