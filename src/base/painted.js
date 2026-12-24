// The things of the home as painted pictures (public/art/things/, made by scripts/cut-things.py), put together in the
// same boxes as the drawn ones in things.js: foot at (0, 0), as wide and high as the thing says. A picture that did not
// arrive leaves its thing drawn.
import { artPath } from '../art.js';

const WAIT = 1500; // ms the home waits for the pictures; later ones show the next time a thing is drawn
// scripts/draw-toys.py; a game that is not here yet shows its drawn toy (toys.js)
const TOYS = ['pyramid', 'compare', 'lovers', 'articles', 'trio', 'clock', 'gems', 'pairs', 'path', 'maze', 'kitchen', 'nests', 'bridge', 'sentence', 'builder', 'ride', 'race', 'ember', 'treasure', 'double', 'dig', 'slice', 'ball'];
const FILES = {
    ...Object.fromEntries(['basket', 'basket-front', 'pot', 'lectern', 'lantern', 'starlamp', 'slate', 'book-red', 'book-blue', 'book-yellow', 'bowl', 'berry', 'map', 'blanket',
        'gate', 'plank', 'nest', 'kite', 'tunnel', ...[1, 2, 3, 4, 5].map((n) => `crystal-${n}`), ...[1, 2, 3, 4, 5, 6].map((n) => `stone-${n}`), ...TOYS.map((id) => `toy-${id}`)].map((id) => [id, `things/${id}`])),
    signpost: 'sprites/signpost', chest: 'adventure/chest-open', ladder: 'garden/things/ladder-wood',
};
const addresses = new Map(); // name -> address of a picture that has arrived
let asked = null;

/** Fetches the pictures once. Resolves when all are there, or after a short while in any case. */
export function loadThings() {
    asked ??= Promise.all(Object.entries(FILES).map(async ([name, file]) => {
        const image = Object.assign(new Image(), { src: artPath(file) });
        try { await image.decode(); addresses.set(name, image.src); } catch { /* it stays drawn */ }
    }));
    return Promise.race([asked, new Promise((done) => setTimeout(done, WAIT))]);
}

/** One picture `width` wide whose foot stands `up` above the ground, its middle at x. */
const put = (name, width, x = 0, up = 0, extra = '') =>
    `<image href="${addresses.get(name)}" x="${x - width / 2}" y="${-up - 400}" width="${width}" height="400" preserveAspectRatio="xMidYMax meet"${extra}/>`;

const IN_BASKET = [[-13, 45], [2, 47], [15, 44], [-22, 43], [23, 43], [-6, 53], [9, 53], [1, 60]];
const IN_BOWL = [[-14, 24], [2, 26], [17, 23], [3, 36]];

const HEAP = [[-52, 0, 72], [-8, 0, 91], [44, 0, 72], [-30, 40, 67], [22, 44, 72], [-4, 82, 58]]; // x, foot, width; the last ones roll away first

// the star lantern's cord up to the rock, and its glow
const STAR_LIGHT = `<path d="M0 -46V-83" fill="none" stroke="#3a2418" stroke-width="2.6" stroke-linecap="round"/><path d="M0 -46V-82" fill="none" stroke="#c98f4e" stroke-width="1" stroke-linecap="round"/>
    <radialGradient id="base-starlight"><stop offset="0.2" stop-color="#fff0a0" stop-opacity="0.8"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient><circle class="base-starglow" cx="0" cy="-17" r="40" fill="url(#base-starlight)" opacity="0.5"/>`;

// needs: the pictures without which the thing stays drawn; svg(state): as in things.js
const PAINTED = {
    exit: { needs: ['signpost'], svg: () => `<g transform="scale(-1 1)">${put('signpost', 116)}</g>` },
    basket: {
        needs: ['basket', 'basket-front', 'berry'],
        svg: ({ food = 0 } = {}) => put('basket', 78) + IN_BASKET.slice(0, food).map(([x, y]) => put('berry', 16, x, y - 12)).join('') + put('basket-front', 78),
    },
    pot: { needs: ['pot'], svg: () => `<ellipse cx="0" cy="-1" rx="24" ry="5" fill="#ff9d3c"/>${put('pot', 74)}` },
    chest: { needs: ['chest', 'toy-ball', 'kite'], svg: () => `${put('kite', 32, 34, 50)}${put('chest', 104)}${put('toy-ball', 30, 33, -2)}` },
    lectern: { needs: ['lectern'], svg: () => put('lectern', 104) },
    slate: {
        needs: ['slate', 'book-red', 'book-blue', 'book-yellow'],
        svg: ({ learning = 1 } = {}) => put('slate', 84) + ['book-red', 'book-blue', 'book-yellow'].slice(0, Math.round(learning * 3)).map((name, i) => put(name, 46, 5 + i * 4, i * 13 - 2)).join(''),
    },
    bowl: { needs: ['bowl', 'berry'], svg: ({ food = 0 } = {}) => put('bowl', 78) + IN_BOWL.slice(0, Math.round(food * 4)).map(([x, y]) => put('berry', 20, x, y)).join('') },
    map: { needs: ['map'], svg: () => put('map', 56, 0, 1) },
    nest: { needs: ['nest'], svg: () => put('nest', 112, 0, -4) },
    gate: { needs: ['gate'], svg: () => put('gate', 150) },
    lantern: { needs: ['lantern'], svg: ({ color = '#ffd66b' } = {}) => `<circle cx="0" cy="-34" r="30" fill="${color}" opacity="0.5"/>${put('lantern', 35)}<circle cx="0" cy="-31" r="11" fill="${color}" opacity="0.45"/>` },
    starlamp: { needs: ['starlamp'], svg: () => STAR_LIGHT + put('starlamp', 36) },
    task: { needs: ['slate'], svg: () => put('slate', 24, 0, -1) },
    blanket: { needs: ['blanket'], svg: () => put('blanket', 98, 0, -2) },
    berry: { needs: ['berry'], svg: () => put('berry', 24) },
    rubble: {
        needs: [1, 2, 3, 4, 5, 6].map((n) => `stone-${n}`),
        svg: ({ left = 1 } = {}) => HEAP.slice(0, Math.max(1, Math.ceil(HEAP.length * left))).map(([x, up, width], i) => put(`stone-${i + 1}`, width, x, up)).join(''),
    },
    tunnel: { needs: ['tunnel'], svg: () => put('tunnel', 120) },
    crystals: {
        needs: ['plank', 'crystal-1', 'crystal-2', 'crystal-3', 'crystal-4', 'crystal-5'],
        svg: ({ found = [false, false, false, false] } = {}) => {
            const gap = 88 / found.length, width = Math.min(18, gap * 0.95);
            return put('plank', 104) + found.map((has, index) => {
                const x = -44 + gap * (index + 0.5);
                return has ? put(`crystal-${1 + (index % 5)}`, width, x, 11) : `<ellipse cx="${x}" cy="-12" rx="7" ry="2.5" fill="#3a2418" opacity="0.35"/>`;
            }).join('');
        },
    },
    toy: { needs: [], svg: ({ game } = {}) => (addresses.has(`toy-${game}`) ? put(`toy-${game}`, 64) : null) },
};

/** The inside of the thing's picture, or null where it has to be drawn. */
export function paintedThing(id, state) {
    const thing = PAINTED[id];
    return thing?.needs.every((name) => addresses.has(name)) ? thing.svg(state) : null;
}

/** The lamp under the ceiling of a cavern, in the scene's units: x its middle, top where it hangs from. null: drawn. */
export const ladder = (x, y, height) => (addresses.has('ladder') ? `<image href="${addresses.get('ladder')}" x="${x - 19}" y="${y}" width="38" height="${height}" preserveAspectRatio="none"/>` : null);
export const hangingLantern = (x, top) => (addresses.has('lantern') ? `<image href="${addresses.get('lantern')}" x="${x - 17}" y="${top}" width="34" height="66" preserveAspectRatio="xMidYMin meet"/>` : null);
