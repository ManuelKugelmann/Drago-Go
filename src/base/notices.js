// What stands on the notes of the board in front of the home (painted.js, things.js): a few lines, and a tick over them once that is done. Pure.
/** Its size, and where its three notes hang, [left, top, right, low], in units from the foot of the thing: measured in public/art/things/goals.webp. */
export const NOTICES = { wide: 96, high: 82, notes: [[-29, -49.5, -15.4, -29.4], [-9.7, -46, 4, -33.6], [9.2, -43.3, 23.1, -17]] };
const INK = '#6b5646', TICK = '#3f7a3a', PAPER = '#fffdf4', LINE = 4.6; // LINE: from one line to the next

/** done: for every note whether that is done -> what is drawn over the empty board */
export const written = (done = []) => NOTICES.notes.map(([left, top, right, low], i) => {
    const many = Math.floor((low - top - 3) / LINE), lines = Array.from({ length: many }, (_, n) => `M${left + 2.6} ${(top + 4.4 + n * LINE).toFixed(1)}H${(n === many - 1 ? (left + right) / 2 + 1 : right - 2.6).toFixed(1)}`).join('');
    const x = (left + right) / 2, y = (top + low) / 2, tick = `M${x - 7} ${y - 0.5}l5 6.5l9.5 -14`;
    return `<path d="${lines}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity="${done[i] ? 0.45 : 0.9}"/>`
        + (done[i] ? [[PAPER, 7], [TICK, 4.2]].map(([colour, wide]) => `<path d="${tick}" fill="none" stroke="${colour}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round"/>`).join('') : '');
}).join('');
