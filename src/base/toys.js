// The toys on the ledge: one small picture per mini-game, so a child sees which game a toy starts.
// Each is drawn in a box 64 wide and 64 high with its foot at (0, 0), like the things in things.js.
const INK = 'stroke="#3a2418" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const block = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" ${INK}/>`;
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
    ride: `<path d="M-26 -4 v-48 h14 v48 M-26 -30 h14 M-26 -16 h14" fill="none" ${INK}/><path d="M-12 -52 q30 6 40 48 h-12 q-8 -28 -28 -34 Z" fill="#ff6f61" ${INK}/>`,
};

/** The inside of the toy's picture for a game; a ball for a game that has no toy of its own yet. */
export const toySvg = (game) => TOYS[game] ?? BALL;
export const TOY_GAMES = Object.keys(TOYS);
