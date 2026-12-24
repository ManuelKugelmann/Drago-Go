// Life on the map: birds cross the sky, butterflies flutter by day and fireflies glow in the evening (the shadows of
// the clouds lie on the ground of the 3D scene), and rain and snow fall. Drawn on a canvas above the map; it never takes taps.
import { topScreenLately } from '../back.js';
import { drawDownpour } from './downpour.js';
import { FAIR } from './weather.js';

const TAU = Math.PI * 2;
/** Birds, butterflies, fireflies and snow are drawn about 30 times a second: the browser puts the whole page together anew for every picture of this layer. Rain falls too fast for that. */
const GAP = 30;
/** A firefly reaches so far, px. */
const GLOW = 9;
const between = (a, b) => a + Math.random() * (b - a);

/** 'day' | 'dusk' | 'night' for an hour of the day (0–23). Pure. */
export function daytime(hour) {
    if (hour >= 7 && hour < 18) return 'day';
    if ((hour >= 18 && hour < 21) || (hour >= 5 && hour < 7)) return 'dusk';
    return 'night';
}

/**
 * Starts the life layer inside container (the map screen). -> { weather(how it looks, weather.js), rest() }
 * rest(): a slow phone, no birds and butterflies any more; rain and snow still fall. With "reduce motion" set, nothing moves; the light of the time of
 * day is told in any case.
 */
export function startLife(container) {
    let time = null;
    const tellTime = () => { container.dataset.daytime = time = daytime(new Date().getHours()); }; // it gets dark while the child is out
    tellTime();
    setInterval(tellTime, 60_000);
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return { weather() {}, rest() {} };

    const canvas = document.createElement('canvas');
    canvas.className = 'map-life';
    container.append(canvas);
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0, frame = 0, last = 0, sky = FAIR, resting = false;
    const glow = document.createElement('canvas'); // the light of a firefly, painted once

    const flutter = Array.from({ length: time === 'day' ? 7 : 12 }, () => ({
        x: Math.random(), y: Math.random(), phase: Math.random() * TAU, speed: between(0.5, 1.1), hue: Math.floor(between(0, 4))
    }));
    let flock = null;
    let nextFlock = between(4, 12);

    function resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 1.25); // small soft things: a sharper sheet over the whole screen only costs memory
        width = container.clientWidth;
        height = container.clientHeight;
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        glow.width = glow.height = Math.ceil(GLOW * 2 * ratio);
        const pen = glow.getContext('2d'), middle = glow.width / 2, light = pen.createRadialGradient(middle, middle, 0, middle, middle, middle);
        light.addColorStop(0, 'rgba(255, 240, 150, 0.9)');
        light.addColorStop(1, 'rgba(255, 240, 150, 0)');
        pen.fillStyle = light;
        pen.fillRect(0, 0, glow.width, glow.height);
    }

    function drawFlock(dt, now) {
        if (!flock) {
            nextFlock -= dt;
            if (nextFlock > 0) return;
            const fromLeft = Math.random() < 0.5;
            flock = { x: fromLeft ? -40 : width + 40, y: between(0.1, 0.6) * height, vx: (fromLeft ? 1 : -1) * between(45, 70), vy: between(-8, 8), birds: Math.floor(between(3, 7)) };
        }
        flock.x += flock.vx * dt;
        flock.y += flock.vy * dt;
        ctx.strokeStyle = time === 'night' ? 'rgba(230, 235, 255, 0.5)' : 'rgba(50, 45, 60, 0.7)';
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        const facing = Math.sign(flock.vx);
        for (let i = 0; i < flock.birds; i++) {
            // a loose V behind the leader
            const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
            const x = flock.x - facing * row * 16, y = flock.y + side * row * 10;
            const flap = Math.sin(now * 9 + i) * 4;
            ctx.beginPath();
            ctx.moveTo(x - 6, y - flap);
            ctx.lineTo(x, y);
            ctx.lineTo(x + 6, y - flap);
            ctx.stroke();
        }
        if (flock.x < -140 || flock.x > width + 140) {
            flock = null;
            nextFlock = between(14, 34);
        }
    }

    const WING = ['#ffffff', '#ffd76a', '#ff9ec0', '#a8d8ff'];

    function drawFlutter(dt, now) {
        for (const f of flutter) {
            f.phase += dt * f.speed;
            // a slow wandering loop around the home spot
            const x = (f.x + Math.sin(f.phase * 0.7) * 0.05 + Math.sin(f.phase * 1.9) * 0.015) * width;
            const y = (f.y + Math.cos(f.phase * 0.9) * 0.04 + Math.sin(f.phase * 2.3) * 0.012) * height;
            if (time === 'day') {
                const open = Math.abs(Math.sin(now * 14 + f.phase * 5)) * 4 + 1;
                ctx.fillStyle = WING[f.hue];
                ctx.globalAlpha = 0.9;
                ctx.beginPath();
                ctx.ellipse(x - open / 2, y, open / 2 + 1, 3.2, -0.4, 0, TAU);
                ctx.ellipse(x + open / 2, y, open / 2 + 1, 3.2, 0.4, 0, TAU);
                ctx.fill();
            } else {
                ctx.globalAlpha = 0.35 + 0.65 * Math.max(0, Math.sin(now * 1.6 + f.phase * 3));
                ctx.drawImage(glow, x - GLOW, y - GLOW, GLOW * 2, GLOW * 2);
            }
        }
        ctx.globalAlpha = 1;
    }

    const empty = () => resting && !sky.rain && !sky.snow;

    function tick(ms) {
        if (empty()) return run();
        frame = requestAnimationFrame(tick);
        if (topScreenLately()) return; // a screen lies over the map: nobody sees the sky
        const now = ms / 1000;
        if (!sky.rain && ms - last * 1000 < GAP) return;
        const dt = Math.min(0.1, now - last || 0.016);
        last = now;
        ctx.clearRect(0, 0, width, height);
        // in the wet and the cold they sit in the bushes
        if (!resting && !sky.rain && !sky.snow && sky.white < 0.5 && sky.fog < 0.5) drawFlutter(dt, now);
        if (!resting) drawFlock(dt, now);
        drawDownpour(ctx, sky, now, width, height);
    }

    function run() {
        const still = document.hidden || empty();
        canvas.hidden = empty();
        if (!still && !frame) frame = requestAnimationFrame(tick);
        if (still && frame) {
            cancelAnimationFrame(frame);
            frame = 0;
        }
    }

    new ResizeObserver(resize).observe(container);
    document.addEventListener('visibilitychange', run);
    resize();
    run();

    return {
        weather(next) { sky = next; run(); },
        rest() { resting = true; run(); }
    };
}
