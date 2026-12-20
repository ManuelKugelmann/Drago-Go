// Shapes of the berry garden. (a, b) are the two colours of the chosen look.
import { LEAF, SHADOW, circle, each, ellipse, line, path, rect } from './svg.js';

export const beds = (a, b) => each(2, (i) => {
    const y = -6 + i * 38;
    return ellipse(0, y + 14, 92, 10, SHADOW) + rect(-90, y - 12, 180, 26, a, 6) + rect(-82, y - 8, 164, 16, b, 4)
        + each(7, (k, t) => line(`M${-70 + t * 140} ${y}q-4 -10 -8 -8M${-70 + t * 140} ${y}q4 -11 8 -8`, '#6fbf5f', 3));
});

export const berrybush = (a, b) => each(3, (i) => {
    const x = -62 + i * 62;
    return circle(x - 12, -22, 20, b) + circle(x + 12, -24, 22, b) + circle(x, -42, 22, b) + circle(x - 4, -36, 15, '#6fbf5f', ' opacity="0.6"')
        + each(7, (k) => circle(x - 22 + ((k * 17) % 44), -52 + ((k * 13) % 36), 4.5, a) + circle(x - 23 + ((k * 17) % 44), -53 + ((k * 13) % 36), 1.5, '#ffffff', ' opacity="0.7"'));
});

export const fence = (a, b) => ellipse(0, 3, 104, 6, SHADOW) + rect(-104, -34, 208, 6, b, 3) + rect(-104, -16, 208, 6, b, 3)
    + each(11, (i, t) => path(`M${-104 + t * 196} 0l0 -42l6 -8l6 8l0 42z`, a));

export const basket = (a, b) => ellipse(0, 3, 34, 6, SHADOW) + line('M-24 -26q24 -40 48 0', b, 5) + path('M-30 -26L30 -26L22 0L-22 0Z', a) + line('M-28 -18l56 0M-25 -9l50 0', b, 2.5)
    + each(6, (i) => circle(-20 + i * 8, -29 - (i % 2) * 4, 6, i % 3 ? '#ff5c7a' : '#5c7cff')) + path('M-2 -38l6 -6l2 7z', LEAF);
