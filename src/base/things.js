// The things in the dragons' home, drawn by code. Each is { width, height, svg(state) }: drawn in a box
// `width` wide and `height` high whose bottom centre (0, 0) stands on the floor. Pure strings.

import { FOODS } from '../data/foods.js';
import { berriesIn } from './basketful.js';
import { ROW, crystalRow } from './crystals.js';
import { NOTICES, written } from './notices.js';
import { markLate, paintedThing } from './painted.js';
import { toySvg } from './toys.js';

const WOOD = '#9a6a3c', WOOD_DARK = '#6e4726', WOOD_LIGHT = '#c1894f', STRAW = '#e2b858', BERRY = '#a3303f';
const INK = 'stroke="#3a2418" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';

const berry = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${BERRY}" ${INK}/><circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="#ffd0de"/>`;

export const THINGS = {
    basket: {
        width: 92, height: 84,
        // food: how many berries are in the basket, treats: ids of what else is in it
        svg: ({ food = 0 } = {}) => `${berriesIn(food).map(([x, up]) => berry(x, -up - 3)).join('')}
            <path d="M-34 -44 Q0 -84 34 -44" fill="none" stroke="${WOOD_DARK}" stroke-width="6" stroke-linecap="round"/>
            <path d="M-38 -44 H38 L28 -4 Q0 4 -28 -4 Z" fill="${STRAW}" ${INK}/>
            <path d="M-34 -30 H34 M-31 -16 H31 M-18 -44 L-14 -2 M0 -44 V0 M18 -44 L14 -2" fill="none" stroke="#a9792c" stroke-width="2.5"/>`,
    },
    // the pot floats over the embers of the magic hearth (hearth.js)
    pot: {
        width: 92, height: 144,
        svg: () => `<path d="M-40 -56 Q-28 -30 -42 -4 Q0 6 42 -4 Q28 -30 40 -56 Q0 -66 -40 -56 Z" fill="#8a857b" ${INK}/><path d="M-28 -78 Q0 -40 28 -78 Q0 -86 -28 -78 Z" fill="#b8742e" ${INK}/><ellipse cy="-79" rx="22" ry="5" fill="#ff9d3c"/>
            <path d="M-25 -132 H25 V-108 Q24 -97 10 -97 H-10 Q-24 -97 -25 -108 Z" fill="#a8602c" ${INK}/><rect x="-28" y="-137" width="56" height="7" rx="3" fill="#c98046" ${INK}/>`,
    },
    nest: {
        width: 110, height: 40,
        svg: () => `<ellipse cx="0" cy="-12" rx="50" ry="16" fill="${STRAW}" ${INK}/>
            <ellipse cx="0" cy="-16" rx="36" ry="9" fill="#b98a32"/>
            <path d="M-40 -8 l10 -8 M-12 -2 l8 -9 M20 -3 l9 -8 M38 -12 l8 -4" stroke="#a9792c" stroke-width="3" stroke-linecap="round"/>`,
    },
    // what there is to do today: a board with a note for everything. done: which of them are done
    goals: {
        width: NOTICES.wide, height: NOTICES.high,
        svg: ({ done = [] } = {}) => `<path d="M-40 0V-58M40 0V-58" stroke="${WOOD_DARK}" stroke-width="7" stroke-linecap="round"/><rect x="-40" y="-58" width="80" height="44" fill="${WOOD_LIGHT}" ${INK}/>
            <path d="M-54 -58L-42 -84H42L54 -58Z" fill="#7b8088" ${INK}/>${NOTICES.notes.map(([left, top, right, low]) => `<rect x="${left}" y="${top}" width="${right - left}" height="${low - top}" fill="#fff9ea" ${INK}/>`).join('')}${written(done)}`,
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
    well: {
        width: 108, height: 112,
        svg: () => `<rect x="-50" y="-42" width="100" height="32" fill="#8f918a" ${INK}/><ellipse cx="0" cy="-11" rx="50" ry="11" fill="#8f918a" ${INK}/><ellipse cx="0" cy="-42" rx="50" ry="15" fill="#a3a59d" ${INK}/><ellipse cx="0" cy="-42" rx="38" ry="10" fill="#201d1c"/>
            <path d="M-27 -44 V-108 M27 -44 V-108 M-27 -88 H36 v14" fill="none" stroke="${WOOD_DARK}" stroke-width="7" stroke-linecap="round"/><path d="M0 -86 V-40" stroke="#c4a878" stroke-width="2.5"/>`,
    },
    slate: {
        width: 88, height: 112,
        // learning 0..1: how many books lie on the pile (the more the dragon has learned lately)
        svg: ({ learning = 1 } = {}) => `<path d="M-30 0 L-18 -96 M30 0 L18 -96" stroke="${WOOD_DARK}" stroke-width="6" stroke-linecap="round"/>
            <rect x="-30" y="-98" width="60" height="50" rx="5" fill="#33454b" stroke="${WOOD_LIGHT}" stroke-width="6"/>
            <path d="M-18 -82 h10 m-5 -5 v10 M2 -82 h10 M-18 -64 h36" stroke="#f4f1e4" stroke-width="3" stroke-linecap="round"/>
            ${['#e2574c', '#4a90c2', '#f3c84a'].slice(0, Math.round(learning * 3)).map((c, i) => `<rect x="${-24 + i * 4}" y="${-12 - i * 11}" width="42" height="11" rx="3" fill="${c}" ${INK}/>`).join('')}`,
    },
    map: {
        width: 64, height: 64,
        svg: () => `<path d="M-24 -50 L-8 -56 L8 -50 L24 -56 V-8 L8 -2 L-8 -8 L-24 -2 Z" fill="#f4e3b5" ${INK}/>
            <path d="M-8 -56 V-8 M8 -50 V-2" stroke="#c9b48e" stroke-width="2.5"/>
            <path d="M-16 -20 q8 -14 14 -6 t16 -12" fill="none" stroke="#d8366f" stroke-width="3" stroke-dasharray="4 4" stroke-linecap="round"/>
            <path d="M12 -44 l6 6 m0 -6 l-6 6" stroke="#3a2418" stroke-width="3" stroke-linecap="round"/>`,
    },
    camera: {
        width: 66, height: 60,
        svg: () => `<rect x="-28" y="-42" width="56" height="40" rx="7" fill="#5d7075" ${INK}/><rect x="-11" y="-51" width="22" height="11" rx="3" fill="#a5814f" ${INK}/>
            <circle cx="0" cy="-22" r="14" fill="#d8b36a" ${INK}/><circle cx="0" cy="-22" r="8" fill="#26404f"/><circle cx="-3" cy="-25" r="2.4" fill="#fff"/>`,
    },
    tunnel: {
        width: 120, height: 150,
        svg: () => `<path d="M-50 0 V-74 A50 56 0 0 1 50 -74 V0 Z" fill="#1d2c3d" ${INK}/>
            <path d="M-38 0 V-70 A38 44 0 0 1 38 -70 V0 Z" fill="#10202e"/>
            <ellipse cx="0" cy="-8" rx="34" ry="9" fill="#3fb6d8"/>
            <path d="M-22 -10 q8 -6 16 0 M4 -6 q8 -6 16 0" fill="none" stroke="#c9f4ff" stroke-width="3" stroke-linecap="round"/>
            <path d="M-56 0 l10 -14 l12 14 M34 0 l10 -12 l12 12" fill="#8d6f58" ${INK}/>`,
    },
    lantern: {
        width: 60, height: 80,
        // color: how it shines
        svg: ({ color = '#ffd66b' } = {}) => `<circle cx="0" cy="-34" r="30" fill="${color}" opacity="0.45"/>
            <path d="M0 -78 v12" stroke="#3a2418" stroke-width="3"/><rect x="-13" y="-66" width="26" height="8" rx="3" fill="#6e4726" ${INK}/>
            <rect x="-11" y="-58" width="22" height="34" rx="6" fill="${color}" ${INK}/>`,
    },
    // the ember lantern on a wall hook; its glow shows at dusk and at night (base.css)
    emberlamp: {
        width: 52, height: 66,
        svg: () => `<circle class="base-emberglow" cx="0" cy="-26" r="26" fill="#ffb060" opacity="0.25"/>
            <path d="M-12 -62 h12 v10" fill="none" ${INK}/><rect x="-7" y="-52" width="14" height="6" rx="2" fill="${WOOD}" ${INK}/>
            <rect x="-13" y="-46" width="26" height="36" rx="7" fill="#fbe3bd" ${INK}/><path d="M0 -40 l7 12 l-7 14 l-7 -14 Z" fill="#ef7f3a" ${INK}/>`,
    },
    // the shopping list on its nail (errand/)
    list: {
        width: 58, height: 58,
        svg: () => `<path d="M-26 -56 h52 l-2 28 l2 26 h-52 l2 -27 Z" fill="#f1dfb4" ${INK}/><circle cx="0" cy="-52" r="3" fill="#6b5f52"/>
            ${[-40, -26, -12].map((y) => `<circle cx="-15" cy="${y}" r="4.5" fill="#b8473d"/><path d="M-5 ${y} h24" stroke="#4a2e1c" stroke-width="3" stroke-linecap="round"/>`).join('')}`,
    },
    // what dragons eat
    berry: { width: 28, height: 28, svg: () => berry(0, -13, 11) },
    ...Object.fromEntries(Object.entries(FOODS).map(([id, { colour }]) => [id, { width: 28, height: 30, svg: () => `<ellipse cx="0" cy="-13" rx="9" ry="11" fill="${colour}" ${INK}/>` }])),
    crystals: {
        width: ROW, height: 50,
        // found: one true/false per adventure: a crystal stands there, or its place is still empty
        svg: ({ found = [false, false, false, false] } = {}) => {
            const colors = ['#8fe3ff', '#ffb3d1', '#c9a2f2', '#a8e88f', '#ffd66b'];
            return crystalRow(found.length).map(({ x, foot, wide }, index) => {
                const w = wide * 0.45, y = foot - 40;
                return found[index]
                    ? `<path d="M${x} ${y} l${w} 14 l${-w * 0.45} 26 h${-w * 1.1} l${-w * 0.45} -26 Z" fill="${colors[index % colors.length]}" ${INK}/><path d="M${x - w} ${y + 14} h${w * 2} M${x} ${y} v40" stroke="#fff" stroke-width="1.5" opacity="0.7"/>`
                    : `<ellipse cx="${x}" cy="${foot - 1}" rx="7" ry="2.2" fill="#2a1a12" opacity="0.3"/>`;
            }).join('');
        },
    },
    // chapter: what a dragon asks about there (data/base.js); without its picture a young plant
    nature: { width: 64, height: 68, svg: () => `<path d="M0 0C-2 -14 1 -26 0 -38" fill="none" stroke="#5d7d3c" stroke-width="4" stroke-linecap="round"/><path d="M0 -36C-22 -30 -26 -48 -24 -54C-8 -54 0 -48 0 -36ZM0 -30C18 -26 25 -40 24 -48C8 -48 0 -42 0 -30Z" fill="#86a851" ${INK}/>` },
    // game: the mini-game this toy starts; each has its own picture (toys.js)
    toy: { width: 64, height: 68, svg: ({ game } = {}) => toySvg(game) },
};

const LYING = new Set(['path', 'trio', 'sentence', 'articles', 'pairs', 'gems']); // toys of several pieces, as the crystals are: each has its own shade on the ground (scene3d/lying.js)

/** The picture of a thing as an <svg> string: painted where the pictures are there, else drawn. */
export function thingSvg(id, state) {
    const thing = THINGS[id], painted = paintedThing(id, state), late = painted === null ? markLate(id, state) : '', mark = id === 'crystals' || (id === 'toy' && LYING.has(state?.game)) ? ' data-lies' : id === 'lantern' ? ' data-shines' : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-thing.width / 2} ${-thing.height} ${thing.width} ${thing.height + 6}" aria-hidden="true"${mark}${late}>${painted ?? thing.svg(state)}</svg>`;
}

/** The picture in a wish bubble. wish: { kind, id? } as in wishes.js */
export const wishSvg = ({ kind, id, food, treats }) => ({ basket: () => thingSvg('basket', { food, treats }), task: () => thingSvg('slate'), adventure: () => thingSvg('map'), photo: () => thingSvg('camera'), errand: () => thingSvg('list'), game: () => thingSvg('toy', { game: id }), other: () => thingSvg('chest') })[kind]();
