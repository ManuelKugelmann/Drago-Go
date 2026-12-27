// The toys on the ledge: one small picture per mini-game, so a child sees which game a toy starts.
// Each is drawn in a box 64 wide and 64 high with its foot at (0, 0), like the things in things.js.
const INK = 'stroke="#3a2418" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const block = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" ${INK}/>`;
const heart = (x, y, fill) => `<path d="M${x} ${y} c-22 -14 -20 -30 -9 -30 q7 0 9 8 q2 -8 9 -8 c11 0 13 16 -9 30 Z" fill="${fill}" ${INK}/>`;
const BALL = `<circle cx="0" cy="-28" r="26" fill="#ff6f61" ${INK}/><path d="M-24 -38 q24 -14 48 0 M-24 -18 q24 14 48 0" fill="none" stroke="#fff3d6" stroke-width="5"/>`;

const TOYS = {
    // a wall of blocks
    pyramid: `${block(-30, -20, 20, 18, '#f3c84a')}${block(-10, -20, 20, 18, '#62c7e8')}${block(10, -20, 20, 18, '#9bd66a')}${block(-20, -38, 20, 18, '#ff6f61')}${block(0, -38, 20, 18, '#c79be8')}${block(-10, -56, 20, 18, '#f3c84a')}`,
    // a pair of scales
    compare: `<path d="M0 -4 v-46 M-24 -44 h48" fill="none" ${INK}/><path d="M-12 -4 h24" ${INK}/>
        <path d="M-24 -44 l-8 18 h16 Z M24 -44 l-8 22 h16 Z" fill="#fff3d6" ${INK}/><circle cx="-24" cy="-30" r="5" fill="#ff6f61" ${INK}/><circle cx="24" cy="-28" r="7" fill="#62c7e8" ${INK}/>`,
    // three boxes to sort into
    articles: `${block(-30, -26, 18, 24, '#62c7e8')}${block(-9, -26, 18, 24, '#ff9fb8')}${block(12, -26, 18, 24, '#9bd66a')}<path d="M-8 -50 h16 l4 10 h-24 Z" fill="#fff3d6" ${INK}/><path d="M-4 -45 h8" stroke="#3a2418" stroke-width="2"/>`,
    // a little clock
    clock: `<circle cx="0" cy="-30" r="26" fill="#6e4726" ${INK}/><circle cx="0" cy="-30" r="20" fill="#fff7e2"/><path d="M0 -30 v-13 M0 -30 l9 6" fill="none" stroke="#3a2418" stroke-width="3.5" stroke-linecap="round"/>`,
    // two cards that belong together
    pairs: `<rect x="-26" y="-50" width="26" height="36" rx="5" fill="#f6efdc" ${INK} transform="rotate(-10 -13 -32)"/><rect x="0" y="-48" width="26" height="36" rx="5" fill="#dff2e6" ${INK} transform="rotate(9 13 -30)"/><circle cx="-13" cy="-32" r="5" fill="#ff6f61"/><circle cx="13" cy="-30" r="5" fill="#ff6f61"/>`,
    // stepping stones with a way over them
    path: `${[[-28, -22], [-8, -22], [-8, -42], [12, -42], [12, -62]].map(([x, y], i) => block(x, y, 18, 18, i === 0 ? '#f3c84a' : i === 4 ? '#9bd66a' : '#62c7e8')).join('')}<path d="M-19 -13 h20 v-20 h20 v-20" fill="none" stroke="#fff3d6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
    // a slide
    gems: `<rect x="-27" y="-28" width="26" height="26" rx="6" fill="#f6efdc" ${INK}/><rect x="1" y="-28" width="26" height="26" rx="6" fill="#f6efdc" ${INK}/><rect x="-13" y="-56" width="26" height="26" rx="6" fill="#ffe3a8" ${INK}/><circle cx="-14" cy="-15" r="4" fill="#ff6f61"/><circle cx="14" cy="-15" r="4" fill="#ff6f61"/><circle cx="0" cy="-43" r="4" fill="#ff6f61"/>`,
    bridge: `<path d="M-30 -6 q30 -34 60 0" fill="none" stroke="#7ec8e3" stroke-width="6" opacity="0.6"/><path d="M-32 -30 h64 v10 h-64 Z" fill="#c1894f" ${INK}/><path d="M-11 -30 v10 M11 -30 v10" ${INK}/><path d="M-28 -20 v16 M28 -20 v16" ${INK}/><rect x="-10" y="-52" width="20" height="20" rx="5" fill="#f6efdc" ${INK}/><path d="M-4 -36 l4 -12 l4 12 M-2 -41 h4" fill="none" stroke="#2a2118" stroke-width="2.5"/>`,
    // three word tiles in a row and a full stop
    sentence: `${block(-32, -40, 22, 18, '#f7efdc')}${block(-8, -26, 16, 18, '#dff2e6')}${block(10, -40, 18, 18, '#f7efdc')}<circle cx="30" cy="-8" r="4" fill="#3a2418"/><path d="M-32 -6 h56" fill="none" ${INK}/>`,
    // an open book
    story: `<path d="M0 -8 q-14 -12 -30 -4 v-34 q16 -8 30 4 q14 -12 30 -4 v34 q-16 -8 -30 4 Z" fill="#fff3d6" ${INK}/><path d="M0 -42 v34 M-24 -34 q9 -4 18 1 M-24 -25 q9 -4 18 1 M24 -34 q-9 -4 -18 1 M24 -25 q-9 -4 -18 1" fill="none" stroke="#3a2418" stroke-width="2" stroke-linecap="round"/>`,
    ride: `<path d="M-26 -4 v-48 h14 v48 M-26 -30 h14 M-26 -16 h14" fill="none" ${INK}/><path d="M-12 -52 q30 6 40 48 h-12 q-8 -28 -28 -34 Z" fill="#ff6f61" ${INK}/>`,
    // a way into the rock, with a light deep inside
    maze: `<path d="M-30 -2 v-28 q0 -32 30 -32 q30 0 30 32 v28 Z" fill="#8d93b0" ${INK}/><path d="M-16 -2 v-22 q0 -20 16 -20 q16 0 16 20 v22 Z" fill="#2b2440" ${INK}/><circle cx="0" cy="-18" r="7" fill="#ffd66b"/>`,
    // a little pot with something red in it
    kitchen: `<path d="M-14 -8 l-4 8 M14 -8 l4 8" fill="none" ${INK}/><path d="M-26 -42 h52 q4 36 -14 36 h-24 q-18 0 -14 -36 Z" fill="#8394ab" ${INK}/><ellipse cx="0" cy="-42" rx="26" ry="7" fill="#d9543f" ${INK}/><path d="M10 -44 l12 -20" fill="none" stroke="#c1894f" stroke-width="6" stroke-linecap="round"/>`,
    // a chest with gold in it
    treasure: `<path d="M-28 -30 q0 -26 20 -26 h16 q20 0 20 26 Z" fill="#b9793f" ${INK}/><g fill="#ffd66b" ${INK}><circle cx="-14" cy="-30" r="7"/><circle cx="14" cy="-30" r="7"/><circle cx="0" cy="-33" r="8"/></g><path d="M-28 -28 h56 v26 h-56 Z" fill="#a8703f" ${INK}/><path d="M-17 -28 v26 M17 -28 v26" fill="none" stroke="#6e4726" stroke-width="4"/><rect x="-6" y="-27" width="12" height="13" rx="3" fill="#ffd66b" ${INK}/>`,
    // two snowballs, a large one and a small one
    double: `<g fill="#eef7ff" ${INK}><circle cx="-10" cy="-24" r="22"/><circle cx="18" cy="-13" r="12"/></g><path d="M-25 -18 q6 12 21 11 M10 -11 q4 6 12 3" fill="none" stroke="#a9cbe6" stroke-width="4" stroke-linecap="round"/><path d="M-22 -34 q4 -7 11 -8 M12 -19 q2 -3 5 -3" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    // an ammonite: a coiled shell out of the rock
    dig: `<circle cx="0" cy="-27" r="25" fill="#d9a24b" ${INK}/><path d="M4 -27 a4 4 0 0 0 -8 0 a7.5 7.5 0 0 0 15 0 a11.5 11.5 0 0 0 -23 0 a16.5 16.5 0 0 0 33 0" fill="none" ${INK}/>`,
    // a shelf with three crates, room for one more
    tidy: `<g fill="#d9a869" ${INK}><rect x="-24" y="-24" width="20" height="18"/><rect x="2" y="-24" width="20" height="18"/><rect x="-24" y="-50" width="20" height="18"/></g><path d="M-30 0 V-58 M30 0 V-58 M-32 -4 H32 M-32 -30 H32" fill="none" stroke="#8b5f38" stroke-width="5" stroke-linecap="round"/>`,
    // a sheet with a board of four by four
    sudoku: `<path d="M-29 -58 h58 v58 h-58 Z" fill="#f0dcb0" ${INK}/><path d="M-24 -53 h48 v48 h-48 Z M0 -53 v48 M-24 -29 h48" fill="none" stroke="#5d4027" stroke-width="2.5"/><path d="M-12 -53 v48 M12 -53 v48 M-24 -41 h48 M-24 -17 h48" stroke="#5d4027"/>${[[-18, -44, 3], [6, -44, 1], [18, -32, 2], [-6, -20, 4], [18, -8, 3]].map(([x, y, n]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="10" font-weight="700" fill="#2d1a0e">${n}</text>`).join('')}`,
    // two wheels that turn each other
    gears: `${[[-10, -24, 9, 15], [17, -45, 6, 9]].map(([x, y, teeth, r]) => `<circle cx="${x}" cy="${y}" r="${r + 2.5}" fill="none" stroke="#8b5f38" stroke-width="6" stroke-dasharray="${((Math.PI * (r + 2.5)) / teeth).toFixed(2)}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#d9a869" ${INK}/><circle cx="${x}" cy="${y}" r="3" fill="#3a2418"/>`).join('')}`,
    // three stones that make a sum
    trio: `<circle cx="0" cy="-46" r="13" fill="#c79be8" ${INK}/><circle cx="-15" cy="-16" r="13" fill="#62c7e8" ${INK}/><circle cx="15" cy="-16" r="13" fill="#9bd66a" ${INK}/>`,
    // two hearts that belong together
    lovers: `${heart(-13, -10, '#ff6f61')}${heart(13, -22, '#ff9fb8')}`,
    // two banks and the board that is still missing between them
    builder: `${block(-32, -24, 16, 22, '#9bd66a')}${block(16, -24, 16, 22, '#9bd66a')}<path d="M-16 -2 q16 -8 32 0" fill="none" stroke="#7ec8e3" stroke-width="6" opacity="0.7"/><path d="M-17 -50 h34 v9 h-34 Z" fill="#c1894f" ${INK}/><path d="M0 -37 v9 M-5 -32 l5 5 5 -5" fill="none" ${INK}/>`,
    // a wing with the wind under it
    race: `<path d="M-28 -14 q2 -36 54 -40 q-6 10 -8 16 q-8 -2 -12 6 q-8 -3 -13 6 q-9 -1 -21 12 Z" fill="#62c7e8" ${INK}/><path d="M-10 -6 h24 M2 -14 h26" fill="none" ${INK}/>`,
    // half a melon and an orange in a bowl
    slice: '<circle cx="13" cy="-32" r="14" fill="#ee8d2f"/><path d="M-28 -28 a20 20 0 0 1 38 -8 Z" fill="#4c8a4c"/><path d="M-24 -29 a16 16 0 0 1 30 -6 Z" fill="#e2574f"/><path d="M-32 -28 h64 q-4 28 -32 28 t-32 -28 Z" fill="#c08a55"/><path d="M-32 -28 h64" fill="none" stroke="#e8c795" stroke-width="4" stroke-linecap="round"/>',
    // a spark over the river
    ember: `<path d="M-30 -6 q15 -10 30 0 t30 0" fill="none" stroke="#ff8a3c" stroke-width="7" stroke-linecap="round"/><path d="M0 -60 q20 20 14 34 q-4 10 -14 10 q-10 0 -14 -10 q-3 -10 6 -16 q0 8 5 8 q6 -8 3 -26 Z" fill="#ffd66b" ${INK}/>`,
};

/** The inside of the toy's picture for a game; a ball for a game that has no toy of its own yet. */
export const toySvg = (game) => TOYS[game] ?? BALL;
export const TOY_GAMES = Object.keys(TOYS);
