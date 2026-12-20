// Shapes of the tree house area. (a, b) are the two colours of the chosen look.
import { SHADOW, WOOD, circle, each, ellipse, line, path, rect } from './svg.js';

export const tree = (a, b) => ellipse(0, 4, 70, 12, SHADOW) + path('M-20 0q8 -60 -4 -130l48 0q-12 70 -4 130z', WOOD) + path('M-2 0q6 -60 -2 -130l16 0q-6 70 0 130z', '#a87442')
    + line('M-10 -90q-40 -20 -56 -46', WOOD, 12) + line('M16 -96q40 -24 50 -54', WOOD, 11)
    + circle(-60, -150, 44, b) + circle(58, -156, 46, b) + circle(0, -190, 60, b) + circle(-28, -160, 44, a) + circle(34, -170, 46, a) + circle(2, -208, 42, a)
    + each(8, (i) => circle(-58 + ((i * 41) % 118), -214 + ((i * 31) % 70), 7, '#ffffff', ' opacity="0.22"'));

export const ladder = (a, b) => rect(-13, -128, 5, 130, b, 2) + rect(8, -128, 5, 130, b, 2) + each(8, (i) => rect(-12, -14 - i * 15, 24, 5, a, 2));

export const house = (a, b) => rect(-64, -6, 128, 10, WOOD, 3) + rect(-50, -66, 100, 62, b, 4) + path('M-64 -62L0 -112L64 -62Z', a) + path('M-64 -62L0 -112L0 -100L-50 -62Z', '#ffffff', ' opacity="0.25"')
    + rect(-12, -42, 24, 38, WOOD, 4) + circle(6, -22, 2.5, '#ffd75a') + circle(-32, -40, 10, '#bfeaf7') + circle(32, -40, 10, '#bfeaf7')
    + line('M-32 -50l0 20M-42 -40l20 0M32 -50l0 20M22 -40l20 0', WOOD, 2.5);

export const swing = (a, b) => line('M-14 -110l-4 84M14 -110l4 84', b, 3) + rect(-24, -30, 48, 9, a, 4) + ellipse(0, 4, 26, 5, SHADOW);

export const flag = (a, b) => rect(-2, -70, 4, 70, WOOD, 2) + path('M2 -70q22 -10 44 2q-22 10 -44 26z', a) + circle(16, -52, 5, b);
