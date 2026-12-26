// What lies behind the land: the garden's sky and its two rows of trees, since the land lies behind the garden. They go along more slowly than the land,
// the far ones most slowly. Where the pictures are missing: a sky of two colours and flat hills.
import { artPath } from '../art.js';
import { BEHIND, SKIES } from '../data/land.js';

const WAVES = [[[190, 26], [67, 9]], [[130, 20], [41, 7]]]; // of the hills without a picture: [px long, px high]

/** time: 'day', 'dusk' or 'night'; light: [r, g, b] the painted pictures are multiplied with; changed(): a picture has come. -> draw(pen, { wide, high, view, cell }) */
export function createBehind({ time, light, changed }) {
    const pictures = {};
    for (const [name, { art }] of Object.entries(BEHIND)) {
        const image = new Image();
        image.onload = () => { pictures[name] = image; changed(); };
        image.src = artPath(art);
    }
    return (pen, { wide, high, view, cell }) => {
        const painted = Boolean(pictures.sky), { sky, hills } = SKIES[painted ? 'day' : time]; // painted ones are of the day and get the hour's light afterwards
        if (painted) {
            const by = Math.max(wide / pictures.sky.width, high / pictures.sky.height);
            pen.drawImage(pictures.sky, (wide - pictures.sky.width * by) / 2, 0, pictures.sky.width * by, pictures.sky.height * by);
        } else {
            const air = pen.createLinearGradient(0, 0, 0, high);
            air.addColorStop(0, sky[0]);
            air.addColorStop(0.75, sky[1]);
            pen.fillStyle = air;
            pen.fillRect(0, 0, wide, high);
        }
        BEHIND.rows.forEach((name, n) => {
            const { slow, tall, foot } = BEHIND[name], image = pictures[name], base = high / 2 + (foot - view.y * slow) * cell, along = view.x * cell * slow;
            pen.fillStyle = hills[n];
            if (!image) {
                pen.beginPath();
                pen.moveTo(0, high);
                for (let x = 0; x <= wide + 12; x += 12) pen.lineTo(x, base - tall * cell * 0.6 + WAVES[n].reduce((sum, [long, up], w) => sum + up * Math.sin((x + along) / long + n * 2.1 + w), 0));
                pen.lineTo(wide, high);
                pen.fill();
                return;
            }
            pen.fillRect(0, base - 1, wide, high - base + 1);
            const across = tall * cell * image.width / image.height;
            for (let x = -(((along % across) + across) % across); x < wide; x += across) pen.drawImage(image, x, base - tall * cell, across, tall * cell);
        });
        if (!painted || time === 'day') return;
        pen.globalCompositeOperation = 'multiply';
        pen.fillStyle = `rgb(${light.slice(0, 3).map((part) => Math.round(part * 255)).join(' ')})`;
        pen.fillRect(0, 0, wide, high);
        pen.globalCompositeOperation = 'source-over';
    };
}
