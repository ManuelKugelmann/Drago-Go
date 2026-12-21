// The rigged dragon on a canvas: a still picture, and a live animated view.
import { createDragon, setFacing, setMood, setPose, settling } from './rig/dragon.js';
import { drawDragon, drawFood, drawShadow } from './rig/draw.js';
import { paintFinished } from './finish.js';
import { loopFrames } from './rig/loop.js';
import { cheer, startEating, update } from './rig/update.js';
import { fitView } from './rig/view.js';

const STEP = 1 / 60;
const SETTLE_SECONDS = 1.5; // lets the springs of head and tail come to rest before the first picture
const MAX_FRAME = 0.05; // a longer gap (tab was hidden) counts as this many seconds
const STILL_FILL = 0.92;
const COMPACT_FILL = 0.86; // leaves room for the halo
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
    drawShadow(ctx, d, view, !!options?.ground);
    const foodBehind = d.food && d.food.z > d.z;
    if (foodBehind) drawFood(ctx, d, view);
    if (view.quality > 1) paintFinished(ctx, width, height, ratio, (layer) => drawDragon(layer, d, view), options);
    else drawDragon(ctx, d, view);
    if (d.food && !foodBehind) drawFood(ctx, d, view);
}

/**
 * A still picture of the dragon: a square canvas of `size` CSS px, transparent. Same dragon, same picture.
 * options: { mood?, growth?, compact?: true } – compact turns the dragon to the viewer, curls the tail in
 * and adds a light halo, so it fills the square and reads on a busy map.
 */
export function dragonImage(dragon, size, options) {
    const d = settled(dragon, options);
    const canvas = document.createElement('canvas');
    canvas.style.width = canvas.style.height = `${size}px`;
    const ratio = screenRatio(STILL_RATIO);
    const ctx = prepare(canvas, size, size, ratio);
    paint(ctx, d, fitView(d, size, size, options?.compact ? COMPACT_FILL : STILL_FILL, 2), size, size, ratio, { halo: !!options?.compact });
    return canvas;
}

/**
 * An animated dragon without a running rig: one canvas with the `frames` pictures of a seamless idle loop
 * (breathing, a sway of body and tail, one blink) side by side, each `size` CSS px square. Painted once.
 * Show it in a box of `size` px with overflow hidden and move the canvas with
 * `animation: <name> <seconds>s steps(<frames>) infinite` from translateX(0) to translateX(-100%).
 * options: { frames = 8, seconds = 2.4, compact?, growth?, mood? } -> { canvas, frames, seconds }
 * Painting costs about as much as `frames` stills; where that would make the screen stutter use dragonStripSteps.
 */
export function dragonStrip(dragon, size, options) {
    const strip = dragonStripSteps(dragon, size, options);
    while (strip.next()) { /* paint all pictures now */ }
    return { canvas: strip.canvas, frames: strip.frames, seconds: strip.seconds };
}

/**
 * The same strip, painted bit by bit: -> { canvas, frames, seconds, next() }. Each next() paints one picture
 * (about the cost of one still) and returns whether more are to come; call it once per animation frame and
 * show the canvas when it returns false.
 */
export function dragonStripSteps(dragon, size, { frames = 8, seconds = 2.4, ...options } = {}) {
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
        paint(prepare(frame, size, size, ratio), d, view, size, size, ratio, { halo: !!options.compact });
        strip.drawImage(frame, pose.value * frame.width, 0);
        return true;
    };
    return { canvas, frames, seconds, next };
}

/**
 * A live dragon inside `container`: a canvas as wide as the container and two thirds as high.
 * options: { mood?: 'calm' | 'happy' | 'curious' | 'sleepy' | 'grumpy', growth?: 0..1 }
 * options.pose: 'stand' (default), 'sit' or 'lie'; options.facing: 'right' (default) or 'left' – both may be given
 * at the start or with set(); the dragon eases into the pose and turns round on its spot.
 * options.ground: the dragon stands on a painted ground – a stronger shadow under it, and the container gets
 * --dragon-floor, the height of the floor under its feet as a share of the canvas height (e.g. 71.4%).
 * options.onPaint: called after every picture the dragon has painted of itself (for a scene that shows the canvas elsewhere).
 * -> { set(options), action('happy' | 'eat'), destroy() }
 */
export function mountDragon(container, dragon, options = {}) {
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
        paint(prepare(canvas, width, height, ratio), d, view, width, height, ratio, { ground: !!current.ground });
        current.onPaint?.(ms);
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
