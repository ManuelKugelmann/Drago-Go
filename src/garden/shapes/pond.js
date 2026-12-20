// Shapes of the pond area. (a, b) are the two colours of the chosen look.
import { SHADOW, circle, each, ellipse, line, path, rect } from './svg.js';

export const pond = (a, b) => ellipse(0, 0, 112, 44, '#b9a47a') + ellipse(0, 0, 104, 39, b) + ellipse(0, -3, 98, 34, a)
    + line('M-60 -8q14 -7 28 0', '#ffffff', 3, ' opacity="0.6"') + line('M20 10q16 -7 32 0', '#ffffff', 3, ' opacity="0.5"')
    + each(7, (i, t) => ellipse(-100 + t * 200, 30 - Math.abs(t - 0.5) * 50 + (i % 2) * 6, 10, 6, '#c9cfd4'));

export const reeds = (a, b) => ellipse(0, 2, 40, 7, SHADOW) + each(7, (i, t) => {
    const x = -30 + t * 60, top = -70 - (i % 3) * 16, lean = (i % 2 ? 1 : -1) * 6;
    return line(`M${x} 0q${lean} ${top / 2} ${lean * 1.5} ${top}`, a, 4) + (i % 2 ? '' : rect(x + lean * 1.5 - 4, top - 4, 8, 20, b, 4));
});

export const lilies = (a, b) => each(4, (i) => {
    const x = [-58, -12, 34, 66][i], y = [4, 14, -6, 10][i];
    return ellipse(x, y, 17, 8, b) + path(`M${x} ${y}l17 -4l-2 8z`, '#00000022')
        + each(5, (k) => ellipse(x + Math.cos(k * 1.26) * 5, y - 5 + Math.sin(k * 1.26) * 2.5, 5, 3.2, a)) + circle(x, y - 6, 2.5, '#ffd75a');
});

export const bridge = (a, b) => ellipse(0, 4, 70, 8, SHADOW) + path('M-70 0q70 -46 140 0l0 10q-70 -44 -140 0z', b)
    + each(8, (i, t) => rect(-64 + t * 120, -5 - Math.sin(t * Math.PI) * 22, 12, 7, a, 2))
    + each(5, (i, t) => rect(-66 + t * 128, -32 - Math.sin(t * Math.PI) * 22, 4, 28, b, 2)) + line('M-64 -30q64 -46 128 0', b, 4);

export const fountain = (a, b) => ellipse(0, 0, 34, 11, b) + ellipse(0, -3, 30, 8, '#bfeaf7') + rect(-6, -40, 12, 38, a, 4) + ellipse(0, -40, 20, 7, b) + ellipse(0, -42, 16, 4, '#bfeaf7')
    + each(5, (i, t) => line(`M0 -46q${-26 + t * 52} -34 ${-36 + t * 72} 40`, '#ffffff', 2.5, ' opacity="0.75"')) + circle(0, -66, 4, '#ffffff', ' opacity="0.9"');
