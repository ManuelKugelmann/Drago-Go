// The things in the dragons' home, drawn by code. Each is { width, height, svg(state) }: drawn in a box
// `width` wide and `height` high whose bottom centre (0, 0) stands on the floor. Pure strings.

import { toySvg } from './toys.js';

const WOOD = '#9a6a3c', WOOD_DARK = '#6e4726', WOOD_LIGHT = '#c1894f', STRAW = '#e2b858', BERRY = '#d8366f';
const INK = 'stroke="#3a2418" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';

const berry = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${BERRY}" ${INK}/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="#ffd0de"/>`;
const BERRY_SPOTS = [[-14, -46], [2, -50], [16, -45], [-6, -58], [10, -60], [-20, -56], [22, -56], [0, -68]];

export const THINGS = {
    exit: {
        width: 96, height: 130,
        svg: () => `<rect x="-5" y="-118" width="10" height="118" rx="4" fill="${WOOD_DARK}" ${INK}/>
            <path d="M-44 -92 L-22 -114 H40 V-70 H-22 Z" fill="${WOOD_LIGHT}" ${INK}/>
            <path d="M-26 -92 H24 M-26 -92 l12 -10 M-26 -92 l12 10" fill="none" stroke="#3a2418" stroke-width="4" stroke-linecap="round"/>`,
    },
    basket: {
        width: 92, height: 84,
        // food: how many berries are in the basket
        svg: ({ food = 0 } = {}) => `${BERRY_SPOTS.slice(0, Math.min(food, BERRY_SPOTS.length)).map(([x, y]) => berry(x, y)).join('')}
            <path d="M-34 -44 Q0 -84 34 -44" fill="none" stroke="${WOOD_DARK}" stroke-width="6" stroke-linecap="round"/>
            <path d="M-38 -44 H38 L28 -4 Q0 4 -28 -4 Z" fill="${STRAW}" ${INK}/>
            <path d="M-34 -30 H34 M-31 -16 H31 M-18 -44 L-14 -2 M0 -44 V0 M18 -44 L14 -2" fill="none" stroke="#a9792c" stroke-width="2.5"/>`,
    },
    pot: {
        width: 70, height: 110,
        svg: () => `<g class="base-steam" fill="none" stroke="#fff6e6" stroke-width="5" stroke-linecap="round" opacity="0.6">
                <path d="M-10 -58 q-8 -12 0 -24 q8 -12 0 -24"/><path d="M10 -60 q8 -12 0 -24 q-8 -12 0 -24"/></g>
            <path d="M-28 -48 H28 Q34 -8 14 -6 H-14 Q-34 -8 -28 -48 Z" fill="#5f6f7a" ${INK}/>
            <rect x="-32" y="-54" width="64" height="9" rx="4" fill="#7d909c" ${INK}/>
            <path d="M-16 -6 L-22 0 M16 -6 L22 0" stroke="#3a2418" stroke-width="5" stroke-linecap="round"/>
            <ellipse cx="0" cy="0" rx="20" ry="4" fill="#ff9d3c" class="base-glow"/>`,
    },
    nest: {
        width: 110, height: 40,
        svg: () => `<ellipse cx="0" cy="-12" rx="50" ry="16" fill="${STRAW}" ${INK}/>
            <ellipse cx="0" cy="-16" rx="36" ry="9" fill="#b98a32"/>
            <path d="M-40 -8 l10 -8 M-12 -2 l8 -9 M20 -3 l9 -8 M38 -12 l8 -4" stroke="#a9792c" stroke-width="3" stroke-linecap="round"/>`,
    },
    gate: {
        width: 124, height: 176,
        svg: () => `<path d="M-52 0 V-92 A52 52 0 0 1 52 -92 V0 Z" fill="${WOOD}" ${INK}/>
            <path d="M-26 -2 V-136 M0 -2 V-144 M26 -2 V-136" stroke="${WOOD_DARK}" stroke-width="3"/>
            <path d="M-52 -60 H52 M-52 -108 H52" stroke="${WOOD_DARK}" stroke-width="7"/>
            <circle cx="34" cy="-76" r="6" fill="#f3c84a" ${INK}/>
            <path d="M-56 -96 A56 56 0 0 1 56 -96" fill="none" stroke="#5c9a4a" stroke-width="12" stroke-linecap="round"/>
            ${[[-52, -112, '#ff8fb3'], [-28, -142, '#ffd35a'], [0, -152, '#ff8fb3'], [28, -142, '#fff3f8'], [52, -112, '#ffd35a']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}" ${INK}/><circle cx="${x}" cy="${y}" r="3" fill="#f39a2e"/>`).join('')}`,
    },
    chest: {
        width: 104, height: 96,
        svg: () => `<circle cx="-12" cy="-62" r="17" fill="#ff6f61" ${INK}/><path d="M-27 -68 q15 -8 30 0" fill="none" stroke="#fff3d6" stroke-width="4"/>
            <path d="M22 -52 L40 -92 L48 -64 Z" fill="#62c7e8" ${INK}/><path d="M48 -64 q10 10 2 22" fill="none" stroke="#3a2418" stroke-width="2"/>
            <rect x="-42" y="-44" width="84" height="44" rx="6" fill="${WOOD}" ${INK}/>
            <path d="M-42 -44 Q0 -60 42 -44" fill="${WOOD_LIGHT}" ${INK}/>
            <rect x="-7" y="-34" width="14" height="16" rx="3" fill="#f3c84a" ${INK}/>
            <path d="M-26 -42 V0 M26 -42 V0" stroke="${WOOD_DARK}" stroke-width="5"/>`,
    },
    lectern: {
        width: 88, height: 124,
        svg: () => `<path d="M-6 -70 H6 L10 0 H-10 Z" fill="${WOOD_DARK}" ${INK}/><rect x="-24" y="-6" width="48" height="8" rx="3" fill="${WOOD}" ${INK}/>
            <path d="M-38 -74 L38 -92 L38 -80 L-38 -62 Z" fill="${WOOD}" ${INK}/>
            <path d="M-34 -76 L0 -86 L0 -112 L-34 -102 Z" fill="#fff7e2" ${INK}/><path d="M34 -94 L0 -86 L0 -112 L34 -120 Z" fill="#fff7e2" ${INK}/>
            <path d="M-26 -96 l18 -5 M-26 -88 l18 -5 M8 -104 l18 -4 M8 -96 l18 -4" stroke="#b9a37c" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M20 -92 v22 l5 -6 l5 6 v-24" fill="#e2574c" ${INK}/>`,
    },
    slate: {
        width: 88, height: 112,
        // learning 0..1: how many books lie on the pile (the more the dragon has learned lately)
        svg: ({ learning = 1 } = {}) => `<path d="M-30 0 L-18 -96 M30 0 L18 -96" stroke="${WOOD_DARK}" stroke-width="6" stroke-linecap="round"/>
            <rect x="-30" y="-98" width="60" height="50" rx="5" fill="#33454b" stroke="${WOOD_LIGHT}" stroke-width="6"/>
            <path d="M-18 -82 h10 m-5 -5 v10 M2 -82 h10 M-18 -64 h36" stroke="#f4f1e4" stroke-width="3" stroke-linecap="round"/>
            ${['#e2574c', '#4a90c2', '#f3c84a'].slice(0, Math.round(learning * 3)).map((c, i) => `<rect x="${-24 + i * 4}" y="${-12 - i * 11}" width="42" height="11" rx="3" fill="${c}" ${INK}/>`).join('')}`,
    },
    bowl: {
        width: 84, height: 60,
        // food 0..1: how full the dragon's bowl is
        svg: ({ food = 0 } = {}) => `${[[-12, -30], [4, -33], [18, -29], [-2, -42]].slice(0, Math.round(food * 4)).map(([x, y]) => berry(x, y, 8)).join('')}
            <path d="M-34 -30 H34 Q30 0 0 0 Q-30 0 -34 -30 Z" fill="#e9dcc3" ${INK}/>
            <path d="M-28 -18 Q0 -8 28 -18" fill="none" stroke="#c9b48e" stroke-width="3"/>`,
    },
    map: {
        width: 64, height: 64,
        svg: () => `<path d="M-24 -50 L-8 -56 L8 -50 L24 -56 V-8 L8 -2 L-8 -8 L-24 -2 Z" fill="#f4e3b5" ${INK}/>
            <path d="M-8 -56 V-8 M8 -50 V-2" stroke="#c9b48e" stroke-width="2.5"/>
            <path d="M-16 -20 q8 -14 14 -6 t16 -12" fill="none" stroke="#d8366f" stroke-width="3" stroke-dasharray="4 4" stroke-linecap="round"/>
            <path d="M12 -44 l6 6 m0 -6 l-6 6" stroke="#3a2418" stroke-width="3" stroke-linecap="round"/>`,
    },
    tunnel: {
        width: 120, height: 150,
        svg: () => `<path d="M-50 0 V-74 A50 56 0 0 1 50 -74 V0 Z" fill="#1d2c3d" ${INK}/>
            <path d="M-38 0 V-70 A38 44 0 0 1 38 -70 V0 Z" fill="#10202e"/>
            <ellipse cx="0" cy="-8" rx="34" ry="9" fill="#3fb6d8" class="base-glow"/>
            <path d="M-22 -10 q8 -6 16 0 M4 -6 q8 -6 16 0" fill="none" stroke="#c9f4ff" stroke-width="3" stroke-linecap="round"/>
            <path d="M-56 0 l10 -14 l12 14 M34 0 l10 -12 l12 12" fill="#8d6f58" ${INK}/>`,
    },
    rubble: {
        width: 170, height: 120,
        // left 0..1: how much of the heap still lies there
        svg: ({ left = 1 } = {}) => {
            const stones = [[-52, 0, 30, '#7d6656'], [-8, 0, 38, '#8f7663'], [44, 0, 30, '#756052'], [-30, -40, 28, '#9a826f'], [22, -44, 30, '#84705f'], [-4, -82, 24, '#a08874']];
            return stones.slice(0, Math.max(1, Math.ceil(stones.length * left))).map(([x, y, r, fill]) =>
                `<path d="M${x - r} ${y} L${x - r * 0.7} ${y - r * 1.1} L${x + r * 0.5} ${y - r * 1.3} L${x + r} ${y - r * 0.3} L${x + r * 0.8} ${y} Z" fill="${fill}" ${INK}/>`).join('');
        },
    },
    lantern: {
        width: 60, height: 80,
        // color: how it shines
        svg: ({ color = '#ffd66b' } = {}) => `<circle cx="0" cy="-34" r="30" fill="${color}" opacity="0.45"/>
            <path d="M0 -78 v12" stroke="#3a2418" stroke-width="3"/><rect x="-13" y="-66" width="26" height="8" rx="3" fill="#6e4726" ${INK}/>
            <rect x="-11" y="-58" width="22" height="34" rx="6" fill="${color}" ${INK}/>`,
    },
    // a lantern shaped like a star on a wall hook; its glow shows at dusk and at night (base.css)
    starlamp: {
        width: 52, height: 66,
        svg: () => `<circle class="base-starglow" cx="0" cy="-26" r="26" fill="#fff3b0" opacity="0.25"/>
            <path d="M-12 -62 h12 v10" fill="none" ${INK}/><rect x="-7" y="-52" width="14" height="6" rx="2" fill="${WOOD}" ${INK}/>
            <path d="M0 -46 l6 13 l14 2 l-10 10 l3 14 l-13 -7 l-13 7 l3 -14 l-10 -10 l14 -2 Z" fill="#ffe27a" ${INK}/>
            <circle cx="-3" cy="-26" r="3" fill="#fff" opacity="0.8"/>`,
    },
    // small pictures for the thought bubble over a dragon that needs something
    task: {
        width: 30, height: 28,
        svg: () => `<rect x="-12" y="-25" width="24" height="20" rx="3" fill="#33454b" stroke="${WOOD_LIGHT}" stroke-width="3"/>
            <path d="M-7 -15 h6 m-3 -3 v6 M2 -15 h6" stroke="#f4f1e4" stroke-width="2.2" stroke-linecap="round"/>`,
    },
    blanket: {
        width: 100, height: 52,
        svg: () => `<path d="M-46 -4 Q-44 -34 -18 -42 Q12 -50 36 -38 Q47 -30 46 -4 Q0 4 -46 -4 Z" fill="#f2a7b5" ${INK}/>
            <path d="M-30 -36 Q-34 -18 -32 -2 M-6 -45 Q-8 -22 -6 0 M20 -44 Q22 -22 22 -1" stroke="#fde6c8" stroke-width="5" stroke-linecap="round" fill="none"/>
            <path d="M-44 -18 Q0 -10 45 -18" stroke="#fde6c8" stroke-width="4" fill="none"/>
            <path d="M8 -30 l2.6 5.2 5.8 .8 -4.2 4 1 5.8 -5.2 -2.8 -5.2 2.8 1 -5.8 -4.2 -4 5.8 -.8 Z" fill="#ffe08a" stroke="#3a2418" stroke-width="1.5"/>`,
    },
    berry: { width: 28, height: 28, svg: () => berry(0, -13, 11) },
    crystals: {
        width: 104, height: 50,
        // found: one true/false per adventure – a crystal lies there, or its place is still empty
        svg: ({ found = [false, false, false, false] } = {}) => {
            const colors = ['#8fe3ff', '#ffb3d1', '#c9a2f2', '#a8e88f', '#ffd66b'];
            const gap = 88 / found.length;
            return `<path d="M-48 -8 H48 l-6 8 H-42 Z" fill="${WOOD}" ${INK}/><path d="M-36 0 v6 M36 0 v6" ${INK}/>
                ${found.map((has, index) => {
                    const x = -44 + gap * (index + 0.5), w = Math.min(9, gap * 0.4);
                    return has
                        ? `<path d="M${x} -44 l${w} 12 l${-w * 0.55} 24 h${-w * 0.9} l${-w * 0.55} -24 Z" fill="${colors[index % colors.length]}" ${INK}/><path d="M${x - w} -32 h${w * 2} M${x} -44 v36" stroke="#fff" stroke-width="1.5" opacity="0.7"/>`
                        : `<ellipse cx="${x}" cy="-10" rx="7" ry="2.5" fill="#3a2418" opacity="0.3"/>`;
                }).join('')}`;
        },
    },
    // game: the mini-game this toy starts; each has its own picture (toys.js)
    toy: { width: 64, height: 68, svg: ({ game } = {}) => toySvg(game) },
    post: {
        width: 56, height: 100,
        // level 1..10 and progress 0..1 towards the next: marks cut into a measuring post
        svg: ({ level = 1, progress = 0, top = 10 } = {}) => {
            const reach = Math.min(1, (level - 1 + progress) / (top - 1));
            return `<rect x="-9" y="-92" width="18" height="92" rx="5" fill="${WOOD_LIGHT}" ${INK}/>
                <rect x="-6" y="${-4 - 84 * reach}" width="12" height="${84 * reach}" rx="3" fill="#7fc97a"/>
                ${Array.from({ length: top - 1 }, (_, i) => `<path d="M-9 ${-12 - i * 9.3} h${i % 3 === 2 ? 14 : 9}" stroke="#3a2418" stroke-width="2"/>`).join('')}`;
        },
    },
};

/** The picture of a thing as an <svg> string. */
export function thingSvg(id, state) {
    const thing = THINGS[id];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-thing.width / 2} ${-thing.height} ${thing.width} ${thing.height + 6}" aria-hidden="true">${thing.svg(state)}</svg>`;
}
