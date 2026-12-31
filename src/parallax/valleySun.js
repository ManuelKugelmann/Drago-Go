// The magic sun of the hollow world by night: round it the far painting (data/backdrops.js) keeps the light of the day, softer and softer to all sides. So it is one more
// picture, a piece of the painting with see-through edges, that lies over the painting in the light of the hour.
import { artPath } from '../art.js';

const SHARP = 0.75; // px of it for one of the painting: soft as it is, and small in the memory
const STEPS = 16; // of its edge from the middle outwards

/** How much of the day is left so far from the sun, 0 (its middle) .. 1 (as far as it reaches). Pure. */
export function dayAt(far) {
    const out = Math.min(1, Math.max(0, (far - 0.4) / 0.6));
    return Math.exp(-((far / 0.42) ** 1.3)) * (1 - out * out * (3 - 2 * out));
}

/** sun: { at, reach } as in data/backdrops.js. -> where its piece lies, in shares of the painting. Pure. */
export const pieceOf = ({ at: [x, y], reach: [aside, down] }) => ({ left: x - aside, top: y - down, width: 2 * aside, height: 2 * down });

/** painting: the picture as it is by day; much: how much it shines (`magic` in data/light.js). -> a canvas, or null where it does not shine by itself */
export function sunlight(painting, sun, much) {
    if (!much) return null;
    const piece = pieceOf(sun), { width, height } = painting, wide = Math.round(piece.width * width * SHARP), high = Math.round(piece.height * height * SHARP);
    const canvas = Object.assign(document.createElement('canvas'), { width: wide, height: high }), pen = canvas.getContext('2d');
    pen.drawImage(painting, -piece.left * width * SHARP, -piece.top * height * SHARP, width * SHARP, height * SHARP);
    pen.globalCompositeOperation = 'destination-in';
    pen.setTransform(wide / 2, 0, 0, high / 2, wide / 2, high / 2);
    const soft = pen.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (let i = 0; i <= STEPS; i++) soft.addColorStop(i / STEPS, `rgb(0 0 0 / ${(much * dayAt(i / STEPS)).toFixed(3)})`);
    pen.fillStyle = soft;
    pen.fillRect(-1, -1, 2, 2);
    return canvas;
}

/** The same for a painting by its name. -> the canvas, placed in a box that lies on the painting as large as that; null where nothing shines */
export async function sunIn(art, sun, much) {
    if (!much) return null;
    const painting = Object.assign(new Image(), { src: artPath(art) });
    await painting.decode();
    const light = sunlight(painting, sun, much);
    for (const [side, share] of Object.entries(pieceOf(sun))) light.style[side] = `${100 * share}%`;
    return light;
}
