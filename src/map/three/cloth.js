// Striped cloth stretched over posts, as over a stall or a bench, and cloths that hang from a line. Pure.
import { shade } from './light.js';

/** Always one muted colour beside undyed linen. */
export const CLOTHS = [[0.62, 0.34, 0.27], [0.36, 0.48, 0.50], [0.52, 0.53, 0.33], [0.70, 0.55, 0.31]], LINEN = [0.86, 0.81, 0.70];

function sheet(builder, place, corners, color, bright) {
    const first = builder.count;
    for (const [u, v, z] of corners) builder.vertex(...place(u, v), z, u, v, ...color.map((part) => part * bright));
    builder.triangle(first, first + 1, first + 2);
    builder.triangle(first, first + 2, first + 3);
}

/** A roof of strips that slopes to the front, where it hangs down a hand's breadth. half: how far it reaches to either side; front, back: [v, z] of its edges */
export function awning(builder, place, half, [v0, z0], [v1, z1], color, strips = 7) {
    const wide = (half * 2) / strips, [ax, ay] = place(0, 0), [bx, by] = place(0, -1), light = shade((bx - ax) * 0.3, (by - ay) * 0.3, 0.95);
    for (let i = 0; i < strips; i++) {
        const left = -half + i * wide, own = i % 2 ? LINEN : color, front = [left, v0, z0], back = [left, v1, z1], down = [left, v0, z0 - 0.22], over = ([u, v, z]) => [u + wide, v, z];
        sheet(builder, place, [front, over(front), over(back), back], own, light);
        sheet(builder, place, [down, over(down), over(front), front], own, shade(bx - ax, by - ay, 0) * 0.94);
        sheet(builder, place, [back, over(back), over(front), front].map(([u, v, z]) => [u, v, z - 0.03]), own, 0.55); // from below
    }
}

/** A cloth that hangs from a line at the height `top`, seen from both sides. */
export function hanging(builder, place, u0, u1, v, top, low, color) {
    const [ax, ay] = place(0, 0), [bx, by] = place(0, -1), [nx, ny] = [bx - ax, by - ay], front = [[u0, v, low], [u1, v, low], [u1, v, top], [u0, v, top]];
    sheet(builder, place, front, color, shade(nx, ny, 0));
    sheet(builder, place, [front[1], front[0], front[3], front[2]], color, shade(-nx, -ny, 0));
}
