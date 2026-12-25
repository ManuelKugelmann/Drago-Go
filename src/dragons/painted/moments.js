// The moments of a dragon that slides on its belly and flies (rig/soar.js) which are painted ready, and which one fits. Pure.
const count = (many) => Array.from({ length: many }, (_, i) => 1 - (2 * i) / (many - 1)); // wings from 1, up, to -1, down
const ROWS = [{ slide: 1, wings: [1, 0] }, { slide: 0.7, wings: count(3) }, { slide: 0.35, wings: count(5) }, { slide: 0, wings: count(9) }];
const CURLED = -0.4; // raised, the tips of the wings still hang, and pressed down they point up

/** [{ slide: 1 on the belly .. 0 in the air, wing: 1 up .. -1 down (on the belly: 1 a little open, 0 folded), bend }] */
export const MOMENTS = ROWS.flatMap(({ slide, wings }) => wings.map((wing) => ({ slide, wing, bend: CURLED * wing })));

/** Which of them comes nearest. */
export function momentFor({ slide = 1, wing = 0 }) {
    let first = 0, row = 0;
    while (row < ROWS.length - 1 && slide < (ROWS[row].slide + ROWS[row + 1].slide) / 2) first += ROWS[row++].wings.length;
    const away = ROWS[row].wings.map((one) => Math.abs(one - wing));
    return first + away.indexOf(Math.min(...away));
}
