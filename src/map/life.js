// The time of day on the map screen, and the rain and the snow before the map: drawn on a canvas above it that takes no taps. In fair weather
// the canvas is away and wakes nobody. Who flies over the land belongs to the 3D scene (view/solid/fliers.js).
import { topScreenLately } from '../back.js';
import { createLoop } from '../loop.js';
import { drawDownpour } from './downpour.js';
import { FAIR } from './weather.js';

/** Snow is drawn about 30 times a second: the browser puts the whole page together anew for every picture of this layer. Rain falls too fast for that. */
const GAP = 30;

/** 'day' | 'dusk' | 'night' for an hour of the day (0–23). Pure. */
export function daytime(hour) {
    if (hour >= 7 && hour < 18) return 'day';
    if ((hour >= 18 && hour < 21) || (hour >= 5 && hour < 7)) return 'dusk';
    return 'night';
}

/** container: the map screen. -> { weather(how it looks, weather.js) }. With "reduce motion" set nothing falls; the time of day is told in any case. */
export function startLife(container) {
    const tellTime = () => { container.dataset.daytime = daytime(new Date().getHours()); }; // it gets dark while the child is out
    tellTime();
    setInterval(tellTime, 60_000);
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return { weather() {} };

    const canvas = document.createElement('canvas');
    canvas.className = 'map-downpour';
    container.append(canvas);
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0, last = 0, sky = FAIR;

    function resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 1.25); // small soft things: a sharper sheet over the whole screen only costs memory
        width = container.clientWidth;
        height = container.clientHeight;
        const falls = !canvas.hidden;
        canvas.width = falls ? Math.round(width * ratio) : 1;
        canvas.height = falls ? Math.round(height * ratio) : 1;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    const loop = createLoop((now) => {
        if (!sky.rain && now - last < GAP) return 0;
        last = now;
        ctx.clearRect(0, 0, width, height);
        drawDownpour(ctx, sky, now / 1000, width, height);
        return sky.rain ? 0 : GAP;
    }, topScreenLately); // a screen lies over the map: nobody sees the sky

    function run() {
        const falls = Boolean(sky.rain || sky.snow);
        if (canvas.hidden === falls) { canvas.hidden = !falls; resize(); }
        if (document.hidden || !falls) loop.stop(); else loop.start();
    }

    canvas.hidden = true;
    new ResizeObserver(resize).observe(container);
    document.addEventListener('visibilitychange', run);
    resize();
    run();
    return { weather(next) { sky = next; run(); } };
}
