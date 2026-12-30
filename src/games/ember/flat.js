// The same picture without WebGL (src/games/ember/gl.js), for a browser that gives none: the valley in light, a dull, dark copy
// cut off at the line (the void), and the sparks as small pictures laid on top. Plainer and slower, but the game can be played.
import { ACROSS, CELL, SHADED } from './sprites.js';
import { COLUMNS } from './flow.js';
import { FLOATS } from './gl.js';
import { inHour } from '../hour.js';

const MOST = 450; // sparks: every so many-th is left out beyond that
const SOFT = 20; // px: how far the void thins out into the light
const SHADE = 'rgb(44 36 62 / 0.17)'; // the tone of the copy, thin
const BANDS = [3, 2.25, 1.5, 0.75]; // widths of the faint bands the void ends in, in SOFT
const DULL = 'rgb(44 36 62 / 0.78)'; // what lies over the valley in the void: violet, with a little green left of the grass

export function createPlainPainter(canvas, sheet, tints) {
    const ctx = canvas.getContext('2d');
    const tinted = new Map(); // picture and colour -> a small canvas
    let layout = null, ratio = 1, light = null, dull = null;

    function picture(cell, tint) {
        const key = cell * 64 + tint;
        let made = tinted.get(key);
        if (!made) {
            made = document.createElement('canvas');
            made.width = made.height = CELL;
            const paint = made.getContext('2d');
            const stamp = () => paint.drawImage(sheet, (cell % ACROSS) * CELL, Math.floor(cell / ACROSS) * CELL, CELL, CELL, 0, 0, CELL, CELL);
            stamp();
            const shaded = SHADED.includes(cell); // the void: its grey makes the tone darker, as in the shader
            paint.globalCompositeOperation = shaded ? 'multiply' : 'source-atop';
            paint.globalAlpha = shaded ? 1 : 0.8;
            paint.fillStyle = `rgb(${[0, 1, 2].map((i) => Math.round(tints[tint * 3 + i] * 255)).join(' ')})`;
            paint.fillRect(0, 0, CELL, CELL);
            if (shaded) { // multiplying has filled the whole picture: cut its shape out again
                paint.globalCompositeOperation = 'destination-in';
                stamp();
            }
            tinted.set(key, made);
        }
        return made;
    }

    return {
        resize(next, nextRatio, valley, hour) {
            [layout, ratio] = [next, nextRatio];
            canvas.width = Math.round(layout.across * ratio);
            canvas.height = Math.round(layout.height * ratio);
            if (!valley) return;
            light = inHour(valley, hour ?? null);
            dull = document.createElement('canvas');
            dull.width = valley.width;
            dull.height = valley.height;
            const paint = dull.getContext('2d');
            paint.drawImage(valley, 0, 0);
            paint.fillStyle = DULL;
            paint.fillRect(0, 0, dull.width, dull.height);
        },
        draw({ sparks, count, bright }, flow) {
            const { width, across, left, height, sunX, sunY, lowY, topY } = layout, by = canvas.width / across;
            ctx.setTransform(by, 0, 0, canvas.height / height, left * by, 0); // 0 is where the lanes begin
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
            ctx.drawImage(light, -left, 0, across, height);
            const edge = (i) => lowY + (topY - lowY) * flow.line[i] - bright * (height + 80);
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(-left - SOFT, -SOFT);
            ctx.lineTo(-left - SOFT, edge(0));
            for (let i = 0; i < COLUMNS; i++) ctx.lineTo((width * (i + 0.5)) / COLUMNS, edge(i));
            ctx.lineTo(width + left + SOFT, edge(COLUMNS - 1));
            ctx.lineTo(width + left + SOFT, -SOFT);
            // the void ends in faint bands on the light's side instead of at a ruler's edge; the copy covers their other half
            ctx.lineJoin = 'round';
            ctx.strokeStyle = SHADE;
            for (const wide of BANDS) {
                ctx.lineWidth = wide * SOFT;
                ctx.stroke();
            }
            ctx.clip();
            ctx.drawImage(dull, -left, 0, across, height);
            ctx.restore();
            ctx.fillStyle = '#ffe9ae';
            ctx.beginPath();
            ctx.arc(sunX, sunY, 17, 0, Math.PI * 2);
            ctx.fill();
            const jump = Math.max(1, Math.ceil(count / MOST)) * FLOATS;
            for (let at = 0; at < count * FLOATS; at += jump) {
                const size = sparks[at + 2], half = size / 2;
                ctx.globalCompositeOperation = sparks[at + 5] > 0.5 ? 'lighter' : 'source-over';
                ctx.globalAlpha = Math.min(1, sparks[at + 4]);
                ctx.drawImage(picture(sparks[at + 6], sparks[at + 7]), sparks[at] - half, sparks[at + 1] - half, size, size);
            }
        },
        free() {},
    };
}
