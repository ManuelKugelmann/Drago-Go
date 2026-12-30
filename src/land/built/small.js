// A single piece as the child holds it: the same masonry, boards or sheaf that comes into the land, and a clod of earth.
import { BLOCKS, CELL_PX, LOOKS } from '../../data/land.js';
import { createBuilt } from './draw.js';

const PLACE = [0.13, 0.17, 0.74, 0.68]; // on its picture: left, top, width, height in shares
const SEED = 264; // of the land it is taken from: a bit of masonry of five stones, two boards of different tones
const LINE = 1.8, TILT = -0.07; // px; it lies on the board as it was put down
const CLOD = [[0.3, 0.02], [0.62, 0], [0.9, 0.14], [1, 0.46], [0.9, 0.82], [0.64, 1], [0.3, 0.97], [0.05, 0.8], [0, 0.42], [0.1, 0.15]];

/** name: of a piece that is no opening; image: the painting of its material, or none yet; size: px of the picture. */
export function drawPiece(pen, name, image, size) {
    const [left, top, wide, high] = PLACE.map((share) => share * size), look = LOOKS[name], body = image ? pen.createPattern(image, 'repeat') : look.fill;
    if (image) { const by = look.tile.wide / image.width * wide / CELL_PX; body.setTransform(new DOMMatrix([by, 0, 0, by, 0, 0])); } // as large as in the land
    pen.save();
    pen.translate(size / 2, size / 2);
    pen.rotate(TILT);
    pen.translate(left - size / 2, top - size / 2);
    if (BLOCKS[name]) createBuilt(pen, { seed: SEED, spotOf: (x, y) => [x * wide, y * high], line: LINE }).draw(name, [[0, 0]], () => null, { look, body }, 0, 0);
    else clod();
    pen.restore();

    function clod() {
        const spot = ([u, v]) => [u * wide, v * high], middle = (n) => { const [a, b] = [CLOD[n % CLOD.length], CLOD[(n + 1) % CLOD.length]].map(spot); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
        pen.beginPath();
        pen.moveTo(...middle(0));
        for (let n = 1; n <= CLOD.length; n++) pen.quadraticCurveTo(...spot(CLOD[n % CLOD.length]), ...middle(n));
        pen.closePath();
        pen.fillStyle = body;
        pen.fill();
        pen.strokeStyle = look.rim;
        pen.lineWidth = LINE;
        pen.stroke();
    }
}
