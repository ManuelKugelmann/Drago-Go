// Shapes of the flower meadow. (a, b) are the two colours of the chosen look.
import { LEAF, SHADOW, circle, each, ellipse, line, path, rect } from './svg.js';

const flower = (x, y, r, petal, heart) => line(`M${x} ${y}l0 ${r * 3.4}`, LEAF, 2.5) + each(5, (k) => circle(x + Math.cos(k * 1.26) * r, y + Math.sin(k * 1.26) * r, r * 0.72, petal)) + circle(x, y, r * 0.6, heart);

export const flowers = (a, b) => each(16, (i) => {
    const x = -105 + ((i * 53) % 210), y = -34 + ((i * 29) % 44);
    return flower(x, y, 5 + (i % 3), i % 4 === 3 ? '#ffffff' : a, b);
});

const path_ = (a, b) => each(9, (i, t) => {
    const x = -120 + t * 240, y = Math.sin(t * Math.PI * 1.5) * 14;
    return ellipse(x, y, 19, 9, b) + ellipse(x - 1, y - 2, 16, 7, a);
});

export const bush = (a, b) => ellipse(0, 3, 52, 10, SHADOW) + circle(-26, -26, 30, b) + circle(24, -24, 32, b) + circle(0, -48, 34, b)
    + circle(-8, -40, 26, '#6fbf5f', ' opacity="0.6"')
    + each(11, (i) => circle(-40 + ((i * 37) % 82), -66 + ((i * 23) % 56), 6, a) + circle(-40 + ((i * 37) % 82), -66 + ((i * 23) % 56), 2, '#ffe066'));

export const bench = (a, b) => ellipse(0, 3, 54, 8, SHADOW) + rect(-44, -22, 6, 24, b, 2) + rect(38, -22, 6, 24, b, 2)
    + rect(-50, -30, 100, 9, a, 4) + rect(-46, -62, 5, 34, b, 2) + rect(41, -62, 5, 34, b, 2) + rect(-50, -62, 100, 8, a, 4) + rect(-50, -48, 100, 8, a, 4);

export const arch = (a, b) => ellipse(0, 3, 60, 8, SHADOW) + line('M-46 0l0 -70q46 -62 92 0l0 70', '#b98c5a', 7) + line('M-46 0l0 -70q46 -62 92 0l0 70', b, 4, ' stroke-dasharray="10 9"')
    + each(13, (i, t) => {
        const angle = Math.PI * (1 + t), x = Math.cos(angle) * 46, y = t < 0.2 || t > 0.8 ? -70 + Math.abs(t - 0.5) * 2 * 40 - 20 : -70 + Math.sin(angle) * 38;
        return circle(x, y, 7, a) + circle(x - 2, y - 2, 3, '#ffffff', ' opacity="0.5"');
    });

export { path_ as path };
