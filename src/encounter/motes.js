// The small things that float through a place: snow, sparks, pollen. They are painted on one canvas of their own. As
// moving elements of the page they had the whole page styled anew for every picture the dragon paints beside them.
import { fidelity } from '../fidelity.js';
import { calm } from '../calm.js';
import { createLoop } from '../loop.js';

// how each kind moves in its time: px at the start, in the middle and at the end; full: from when to when it is seen best, and how well
const WAYS = {
    drift: { x: [-30, 40, 110], y: [0, -14, 6], full: [0.2, 0.8, 0.75] },
    rise: { x: [0, 8, 16], y: [60, -30, -120], full: [0.2, 0.7, 0.8] },
    fall: { x: [0, -11, -22], y: [-60, 45, 150], full: [0.2, 0.8, 0.85] },
};
const PICTURE_GAP = 30; // ms: they are slow, so about thirty pictures a second will do
const between = ([a, b, c], t) => (t < 0.5 ? a + (b - a) * t * 2 : b + (c - b) * (t * 2 - 1));

/** Pure. move: drift, rise or fall; t: 0 to 1, how far on its way. -> { x, y: px from its own place, seen: 0 to 1 } */
export function moteAt(move, t) {
    const { x, y, full: [from, to, most] } = WAYS[move];
    return { x: between(x, t), y: between(y, t), seen: most * Math.min(1, t / from, (1 - t) / (1 - to)) };
}

/** motes: of data/scenes.js, color: what they glow in. -> the canvas; it paints as long as it is on the page. */
export function floatingMotes({ move, count, size }, color) {
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
    canvas.className = 'encounter-motes';
    const all = Array.from({ length: count }, () => ({
        left: Math.random(), top: Math.random() * 0.6, radius: (size * (0.6 + Math.random() * 0.8)) / 2, seconds: 9 + Math.random() * 9, start: Math.random(),
    }));
    let wasThere = false;
    function paint(seconds) {
        const { clientWidth: width, clientHeight: height } = canvas;
        if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height }); // one pixel per px: they are soft dots
        else ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = color;
        for (const { left, top, radius, seconds: long, start } of all) {
            const { x, y, seen } = moteAt(move, (seconds / long + start) % 1);
            ctx.globalAlpha = seen;
            ctx.beginPath();
            ctx.arc(left * width + x, top * height + y, radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    // between two of its pictures it lets the screen be: asking for a picture that is not painted costs a pass over the whole page
    const loop = createLoop((now) => {
        if (canvas.isConnected) wasThere = true;
        else if (wasThere) { loop.stop(); return 0; } // the place was left
        if (fidelity() === 'light') { canvas.remove(); loop.stop(); return 0; }
        if (!canvas.clientWidth) return PICTURE_GAP;
        paint(now / 1000);
        if (calm()) loop.stop();
        return PICTURE_GAP;
    }, () => document.hidden);
    loop.start();
    return canvas;
}
