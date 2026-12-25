// The moments of a dragon that slides on its belly and flies (rig/soar.js) which are painted ready, and which one fits. Pure.
const count = (many) => Array.from({ length: many }, (_, i) => 1 - (2 * i) / (many - 1)); // wings from 1, up, to -1, down
const ROWS = [{ slide: 1, wings: [1, 0] }, { slide: 0.7, wings: count(3) }, { slide: 0.35, wings: count(5) }, { slide: 0, wings: count(9) }];
const CURLED = -0.4; // raised, the tips of the wings still hang, and pressed down they point up

const all = (rows, face) => rows.flatMap(({ slide, wings }) => wings.map((wing) => ({ slide, wing, bend: CURLED * wing, face })));
const FACES = ['glad', 'oops'], SHOWN = ROWS.filter(({ slide }) => slide === 1 || slide === 0); // between lying and flying it has its plain face: that is over in a moment, and pictures cost memory

/** [{ slide: 1 on the belly .. 0 in the air, wing: 1 up .. -1 down (on the belly: 1 a little open, 0 folded), bend, face: 'plain', 'glad' or 'oops' }] */
export const MOMENTS = [...all(ROWS, 'plain'), ...FACES.flatMap((face) => all(SHOWN, face))];
/** So many of them, the first ones, have the plain face. */
export const PLAIN = all(ROWS).length;
const MORE = all(SHOWN).length;

/** Which of them comes nearest. */
export function momentFor({ slide = 1, wing = 0, face = 'plain' }) {
    let first = 0, row = 0;
    while (row < ROWS.length - 1 && slide < (ROWS[row].slide + ROWS[row + 1].slide) / 2) first += ROWS[row++].wings.length;
    const shown = SHOWN.indexOf(ROWS[row]), other = FACES.indexOf(face);
    if (shown >= 0 && other >= 0) first = PLAIN + other * MORE + (shown ? SHOWN[0].wings.length : 0);
    const away = ROWS[row].wings.map((one) => Math.abs(one - wing));
    return first + away.indexOf(Math.min(...away));
}
