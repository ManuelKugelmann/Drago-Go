// The drawn dragon on a canvas: a still picture, and a live animated view. It stands in for a dragon without a painting.
import { createDragon, setFacing, setMood, setPose, settling } from './dragon.js';
import { drawDragon, drawFood, drawShadow } from './draw.js';
import { paintFinished } from '../finish.js';
import { loopFrames } from './loop.js';
import { cheer, startEating, update } from './update.js';
import { fitView } from './view.js';

const STEP = 1 / 60;
const SETTLE_SECONDS = 1.5; // lets the springs of head and tail come to rest before the first picture
const MAX_FRAME = 0.05; // a longer gap (tab was hidden) counts as this many seconds
const STILL_FILL = 0.92;
const COMPACT_FILL = 0.86; // on the map
const LIVE_FILL = 0.78; // room for a hop, a stretch of the wings, the reach for the berry
const LIVE_ASPECT = 1.5; // a dragon with its tail is wider than tall, so the live view is too
const SLOW_FRAME_MS = 30;
const SLOW_FRAMES_BEFORE_STEP_DOWN = 50;
const STILL_RATIO = 3; // stills are painted once, so they may be as sharp as the screen
const LIVE_RATIO = 2;
const REFIT_SECONDS = 1.5; // how long the view still follows the dragon after it has turned or reached its pose
const STRIP_FILL = 0.74; // room for breathing and the swaying tail

function settled(dragon, options) {
    const d = createDragon(dragon, options);
    for (let t = 0; t < SETTLE_SECONDS; t += STEP) update(d, STEP);
    return d;
}

// Sizes the canvas for the screen and clears it. -> its 2D context, scaled to CSS px.
function prepare(canvas, width, height, ratio) {
    const pixels = Math.round(width * ratio);
    if (canvas.width !== pixels) { canvas.width = pixels; canvas.height = Math.round(height * ratio); }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return ctx;
}

const screenRatio = (most) => Math.min(window.devicePixelRatio || 1, most);

// Shadow first, then the dragon; at full detail the dragon gets its painterly finish.
function paint(ctx, d, view, width, height, ratio, options) {
    if (options?.shadow !== false) drawShadow(ctx, d, view, !!options?.ground);
    const foodBehind = d.food && d.food.z > d.z;
    if (foodBehind) drawFood(ctx, d, view);
    if (view.quality > 1) paintFinished(ctx, width, height, ratio, (layer) => drawDragon(layer, d, view));
    else drawDragon(ctx, d, view);
    if (d.food && !foodBehind) drawFood(ctx, d, view);
}

/** See dragonImage in ../canvas.js. compact turns the dragon to the viewer and curls the tail in. */
export function drawnImage(dragon, size, options) {
    const d = settled(dragon, options);
    const canvas = document.createElement('canvas');
    canvas.style.width = canvas.style.height = `${size}px`;
    const ratio = screenRatio(STILL_RATIO);
    const ctx = prepare(canvas, size, size, ratio);
    paint(ctx, d, fitView(d, size, size, options?.compact ? COMPACT_FILL : STILL_FILL, 2), size, size, ratio);
    return canvas;
}

/** See dragonStripSteps in ../canvas.js. Each next() costs about as much as one still. */
export function drawnStripSteps(dragon, size, { frames = 8, seconds = 2.4, ...options } = {}) {
    const d = settled(dragon, options);
    const ratio = screenRatio(LIVE_RATIO);
    const view = fitView(d, size, size, STRIP_FILL, 2);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(size * ratio) * frames;
    canvas.height = Math.round(size * ratio);
    canvas.style.cssText = `display:block;width:${size * frames}px;height:${size}px`;
    const strip = canvas.getContext('2d');
    const frame = document.createElement('canvas');
    const poses = loopFrames(d, frames, seconds);
    const next = () => {
        const pose = poses.next();
        if (pose.done) return false;
        paint(prepare(frame, size, size, ratio), d, view, size, size, ratio);
        strip.drawImage(frame, pose.value * frame.width, 0);
        return true;
    };
    return { canvas, frames, seconds, next, renewed() {} };
}

/** See mountDragon in ../canvas.js. It eases into a pose and turns round on its spot. */
export function mountDrawn(container, dragon, options = {}) {
    let current = { ...options };
    let d = settled(dragon, current);
    setPose(d, current.pose);
    setFacing(d, current.facing);
    let width = 0, height = 0, view = null, quality = 2, slow = 0, last = 0, frame = 0, onScreen = true;
    let refit = 0, full = 0; // full: the scale of the dragon as it stands
    const canvas = document.createElement('canvas');
    canvas.style.cssText = `display:block;width:100%;aspect-ratio:${LIVE_ASPECT}`;
    container.append(canvas);

    function layout() {
        width = canvas.clientWidth || 200;
        height = width / LIVE_ASPECT;
        view = fitView(d, width, height, LIVE_FILL, quality);
        full = view.s;
        if (current.ground) container.style.setProperty('--dragon-floor', `${(view.gy / height * 100).toFixed(1)}%`);
    }

    function tick(ms) {
        const real = ms - last;
        last = ms;
        // if frames take too long for a while, drop detail one step so the motion stays smooth
        if (real < 400) {
            slow = real > SLOW_FRAME_MS ? slow + 1 : Math.max(0, slow - 2);
            if (slow > SLOW_FRAMES_BEFORE_STEP_DOWN && quality > 0) { quality -= 1; slow = 0; view.quality = quality; }
        }
        const dt = Math.min(MAX_FRAME, real / 1000 || STEP);
        update(d, dt);
        if (settling(d)) refit = REFIT_SECONDS;
        if (refit > 0) {
            // turned round or lying down, the dragon fills another box: the view slides over it and, if it must,
            // draws it smaller – the feet stay on their line, and no tail tip is cut off at the edge
            refit -= dt;
            const fit = fitView(d, width, height, LIVE_FILL, quality), k = Math.min(1, dt * 4);
            view.x += (fit.x - view.x) * k;
            view.s += (Math.min(full, fit.s) - view.s) * k;
        }
        const ratio = screenRatio(quality > 0 ? LIVE_RATIO : 1);
        paint(prepare(canvas, width, height, ratio), d, view, width, height, ratio, { ground: !!current.ground, shadow: current.shadow });
        current.onPaint?.(ms, true);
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
        feel(element, where, { quiet } = {}) { element.addEventListener('click', () => { if (!quiet?.()) cheer(d); }); },
        tapped: () => true,
        set(changes) {
            const grown = changes.growth != null && changes.growth !== current.growth;
            current = { ...current, ...changes };
            if (grown) { d = settled(dragon, current); layout(); } else if (changes.mood) setMood(d, changes.mood);
            if (grown || changes.pose) setPose(d, current.pose);
            if (grown || changes.facing) setFacing(d, current.facing);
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
