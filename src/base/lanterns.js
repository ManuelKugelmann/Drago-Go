// The goals of the day in the library: three paper lanterns, the same as over the evening hill (src/quests/), on a rack of branches.
const EDGE = '#3a2418', WOOD = '#8a6441', LIT = '#b48a5c';
/** tall: of a lantern; at: where the three hang, [middle, upper end], in units from the foot of the thing. */
export const LANTERNS = { wide: 84, high: 104, tall: 38, at: [[-20, -91], [1, -66], [21, -92]] };
const branch = (way, thick) => `<path d="${way}" stroke="${EDGE}" stroke-width="${thick + 2}"/><path d="${way}" stroke="${WOOD}" stroke-width="${thick}"/><path d="${way}" transform="translate(-0.8 -0.9)" stroke="${LIT}" stroke-width="${thick * 0.3}"/>`;
const rope = (x, y) => `<path d="M${x - 2.5} ${y - 3}l5 5M${x + 2.5} ${y - 3}l-5 5" stroke="${EDGE}" stroke-width="3.2"/><path d="M${x - 2.5} ${y - 3}l5 5M${x + 2.5} ${y - 3}l-5 5" stroke="#d8b98a" stroke-width="1.8"/>`;
/** Two forked branches at each side, one across; crooked, as they grew. */
export const lanternRack = () => `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${branch('M-26 -1Q-31 -50 -36 -100', 4)}${branch('M29 -2Q32 -48 37 -101', 4)}<path d="M1 -92L1 -66" stroke="#5b4030" stroke-width="1.3"/>${branch('M-40 -93Q-14 -97 6 -94T41 -96', 4.4)}${branch('M-39 -1Q-35 -50 -32 -101', 4.6)}${branch('M39 -1Q36 -52 32 -100', 4.6)}${rope(-34, -93)}${rope(34, -95)}</g>`;
