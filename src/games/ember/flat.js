// The same picture without WebGL (src/games/ember/gl.js), for a browser that gives none: the valley in light, a grey copy
// cut off at the line, and the sparks as small pictures laid on top. Plainer and slower, but the game can be played.
import { ACROSS, CELL, SLEEPY } from './sprites.js';
import { COLUMNS } from './flow.js';
import { FLOATS } from './gl.js';

const MOST = 450; // sparks: every so many-th is left out beyond that
const SOFT = 14; // px: how far the grey thins out into the light
const SHADE = 'rgb(50 48 78 / 0.3)'; // the grey of the copy, thin

/** The painted valley in the light of the hour: multiplied with it, once. */
function inHour(valley, [red, green, blue]) {
    const copy = document.createElement('canvas'), paint = copy.getContext('2d');
    copy.width = valley.width;
    copy.height = valley.height;
    paint.drawImage(valley, 0, 0);
    paint.globalCompositeOperation = 'multiply';
    paint.fillStyle = `rgb(${[red, green, blue].map((part) => Math.round(Math.min(1, part) * 255)).join(' ')})`;
    paint.fillRect(0, 0, copy.width, copy.height);
    return copy;
}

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
            paint.drawImage(sheet, (cell % ACROSS) * CELL, Math.floor(cell / ACROSS) * CELL, CELL, CELL, 0, 0, CELL, CELL);
            paint.globalCompositeOperation = 'source-atop';
            paint.globalAlpha = cell === SLEEPY ? 0.4 : 0.8; // its face stays to be seen
            paint.fillStyle = `rgb(${[0, 1, 2].map((i) => Math.round(tints[tint * 3 + i] * 255)).join(' ')})`;
            paint.fillRect(0, 0, CELL, CELL);
            tinted.set(key, made);
        }
        return made;
    }

    return {
        resize(next, nextRatio, valley, hour) {
            [layout, ratio, light] = [next, nextRatio, hour ? inHour(valley, hour) : valley];
            canvas.width = Math.round(layout.across * ratio);
            canvas.height = Math.round(layout.height * ratio);
            dull = document.createElement('canvas');
            dull.width = valley.width;
            dull.height = valley.height;
            const paint = dull.getContext('2d');
            paint.drawImage(valley, 0, 0);
            paint.fillStyle = 'rgb(50 48 78 / 0.72)';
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
            // the grey ends in two faint bands on the light's side instead of at a ruler's edge; the copy covers their other half
            ctx.lineJoin = 'round';
            ctx.strokeStyle = SHADE;
            for (const wide of [SOFT * 2, SOFT]) {
                ctx.lineWidth = wide;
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
