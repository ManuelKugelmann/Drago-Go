// One bird of the flock as a small body: beak, trunk, forked tail and two wings of two parts each. Pure numbers, metres; how the wings beat is up to
// the graphics card (view/solid/fliers.js). A corner: [to its right, forward, up], and how it is coloured: 0 the back … 1 the belly, 2 a wing, 3 its tip.

/** The wing bends here, metres from the middle. */
export const WRIST = 0.95;
const TIP = 2.15;
// trunk: [forward, half as wide, half as high, how high its middle lies]
const TRUNK = [[1.12, 0, 0, 0.02], [0.92, 0.07, 0.07, 0.05], [0.72, 0.15, 0.15, 0.07], [0.3, 0.2, 0.21, 0], [-0.25, 0.17, 0.16, -0.01], [-0.8, 0.05, 0.05, 0.03]];
// wing: [out, front edge, back edge]
const WING = [[0.1, 0.4, -0.3], [0.5, 0.52, -0.3], [WRIST, 0.6, -0.16], [1.5, 0.34, -0.2], [TIP, -0.32, -0.36]];

/** -> { corners: numbers, 4 to a corner, three corners to a triangle } */
export function birdForm() {
    const corners = [], tri = (...three) => three.forEach((corner) => corners.push(...corner)), quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
    const round = TRUNK.map(([ahead, wide, high, up]) => [[0, up + high, 0], [wide, up, 0.5], [0, up - high, 1], [-wide, up, 0.5]].map(([side, top, tone]) => [side, ahead, top, tone]));
    for (let i = 1; i < round.length; i++) for (let k = 0; k < 4; k++) quad(round[i - 1][k], round[i - 1][(k + 1) % 4], round[i][(k + 1) % 4], round[i][k]);
    for (const side of [-1, 1]) {
        tri([0, -0.7, 0.04, 0], [side * 0.34, -1.55, 0.04, 3], [0, -1.18, 0.04, 0]); // one half of the fork
        for (let i = 1; i < WING.length; i++) {
            const [[a, front, back], [b, ahead, behind]] = [WING[i - 1], WING[i]], tone = (out) => 2 + Math.max(0, (out - WRIST) / (TIP - WRIST));
            quad([side * a, front, 0.08, tone(a)], [side * b, ahead, 0.08, tone(b)], [side * b, behind, 0.08, tone(b)], [side * a, back, 0.08, tone(a)]);
        }
    }
    return corners;
}

/** Where each of so many flies: [to the right of the leader, behind it, higher, 0..1 its own], loosely spread, nobody within a wing of another. */
export function flockPlaces(birds) {
    return Array.from({ length: birds }, (_, i) => {
        const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1, own = (i * 0.37) % 1;
        return [side * row * 7.5 + 3 * (own - 0.5), row * 6.5 + 4 * ((i * 0.61) % 1), 3.5 * Math.sin(i * 2.4), own];
    });
}
