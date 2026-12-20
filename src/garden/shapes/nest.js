// Shapes of the nest area. (a, b) are the two colours of the chosen look.
import { SHADOW, WOOD, circle, each, ellipse, line, path, rect } from './svg.js';

export const nest = (a, b) => ellipse(0, 2, 62, 14, SHADOW)
    + ellipse(0, -14, 58, 24, b) + ellipse(0, -22, 50, 17, a) + ellipse(0, -20, 34, 9, b, ' opacity="0.55"')
    + each(9, (i, t) => line(`M${-52 + t * 104} ${-10 + Math.sin(i * 2.1) * 5}l${10 - (i % 3) * 9} -9`, b, 3));

export const stones = (a, b) => each(9, (i, t) => {
    const angle = Math.PI * (0.05 + t * 0.9), x = Math.cos(angle) * 80, y = 4 + Math.sin(angle) * 20;
    return ellipse(x, y + 3, 11, 4, SHADOW) + ellipse(x, y - 4, 11 + (i % 3) * 2, 8 + (i % 2) * 2, i % 2 ? a : b) + ellipse(x - 3, y - 7, 4, 2.5, '#ffffff', ' opacity="0.45"');
});

export const lantern = (a, b) => ellipse(0, 2, 16, 5, SHADOW) + rect(-3, -120, 6, 120, WOOD, 3) + line('M0 -118q22 -8 26 14', WOOD, 5)
    + circle(26, -78, 26, a, ' opacity="0.3"') + rect(15, -100, 22, 6, b, 3) + rect(16, -94, 20, 30, a, 6) + rect(15, -64, 22, 6, b, 3)
    + ellipse(26, -80, 5, 9, '#ffffff', ' opacity="0.8"');

export const blanket = (a, b) => path('M-60 -6L-30 -34L62 -26L36 8Z', a) + each(4, (i) => path(`M${-48 + i * 26} ${-16 - i * 2}l12 -11l10 1l-12 11z`, b))
    + circle(22, -24, 9, '#c98a4a') + ellipse(22, -27, 9, 5, '#e8b56a') + circle(-8, -14, 6, '#ff5c7a') + circle(0, -10, 6, '#ff5c7a') + line('M-4 -18l2 -6', '#4f9a4a', 2);
