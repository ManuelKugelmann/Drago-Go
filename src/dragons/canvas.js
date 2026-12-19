// The rigged dragon on a canvas: a still picture, and a live animated view.
import { createDragon, setMood } from './rig/dragon.js';
import { drawDragon, drawFood } from './rig/draw.js';
import { cheer, startEating, update } from './rig/update.js';
import { fitView } from './rig/view.js';

const STEP = 1 / 60;
const SETTLE_SECONDS = 1.5; // lets the springs of head and tail come to rest before the first picture
const MAX_FRAME = 0.05; // a longer gap (tab was hidden) counts as this many seconds
const STILL_FILL = 0.92;
const LIVE_FILL = 0.7; // room for a hop, a stretch of the wings, the reach for the berry
const SLOW_FRAME_MS = 30;
const SLOW_FRAMES_BEFORE_STEP_DOWN = 50;

function settled(dragon, options) {
    const d = createDragon(dragon, options);
    for (let t = 0; t < SETTLE_SECONDS; t += STEP) update(d, STEP);
    return d;
}

// Sizes the canvas for the screen and clears it. -> its 2D context, scaled to CSS px.
function prepare(canvas, size, quality) {
    const ratio = Math.min(window.devicePixelRatio || 1, quality > 0 ? 2 : 1);
    const pixels = Math.round(size * ratio);
    if (canvas.width !== pixels) canvas.width = canvas.height = pixels;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, size, size);
    return ctx;
}

/** A still picture of the dragon: a square canvas of `size` CSS px, transparent. Same dragon, same picture. */
export function dragonImage(dragon, size, options) {
    const d = settled(dragon, options);
    const canvas = document.createElement('canvas');
    canvas.style.width = canvas.style.height = `${size}px`;
    const ctx = prepare(canvas, size, 2);
    drawDragon(ctx, d, fitView(d, size, STILL_FILL, 2));
    return canvas;
}

/**
 * A live dragon inside `container` (it fills the container's width, square).
 * options: { mood?: 'calm' | 'happy' | 'curious' | 'sleepy' | 'grumpy', growth?: 0..1 }
 * -> { set(options), action('happy' | 'eat'), destroy() }
 */
export function mountDragon(container, dragon, options = {}) {
    let current = { ...options };
    let d = settled(dragon, current);
    let size = 0, view = null, quality = 2, slow = 0, last = 0, frame = 0, onScreen = true;
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:block;width:100%;aspect-ratio:1';
    container.append(canvas);

    function layout() {
        size = canvas.clientWidth || 200;
        view = fitView(d, size, LIVE_FILL, quality);
    }

    function tick(ms) {
        const real = ms - last;
        last = ms;
        // if frames take too long for a while, drop detail one step so the motion stays smooth
        if (real < 400) {
            slow = real > SLOW_FRAME_MS ? slow + 1 : Math.max(0, slow - 2);
            if (slow > SLOW_FRAMES_BEFORE_STEP_DOWN && quality > 0) { quality -= 1; slow = 0; view.quality = quality; }
        }
        update(d, Math.min(MAX_FRAME, real / 1000 || STEP));
        const ctx = prepare(canvas, size, quality);
        const foodBehind = d.food && d.food.z > d.z;
        if (foodBehind) drawFood(ctx, d, view);
        drawDragon(ctx, d, view);
        if (d.food && !foodBehind) drawFood(ctx, d, view);
        frame = requestAnimationFrame(tick);
    }

    // The loop only runs while the dragon can be seen.
    function run() {
        const wanted = onScreen && !document.hidden;
        if (wanted && !frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
        if (!wanted && frame) { cancelAnimationFrame(frame); frame = 0; }
    }
    const watcher = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; run(); });
    const resizer = new ResizeObserver(layout);
    watcher.observe(canvas);
    resizer.observe(canvas);
    document.addEventListener('visibilitychange', run);
    layout();
    run();

    return {
        set(changes) {
            const grown = changes.growth != null && changes.growth !== current.growth;
            current = { ...current, ...changes };
            if (grown) { d = settled(dragon, current); layout(); } else if (changes.mood) setMood(d, changes.mood);
        },
        action(name) {
            if (name === 'happy') cheer(d);
            else if (name === 'eat' && d.state === 'idle') startEating(d);
        },
        destroy() {
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
            watcher.disconnect();
            resizer.disconnect();
            document.removeEventListener('visibilitychange', run);
            canvas.remove();
        },
    };
}
