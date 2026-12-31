// The things of the home as painted pictures (public/art/things/, made by scripts/cut-things.py), put together in the
// same boxes as the drawn ones in things.js: foot at (0, 0), as wide and high as the thing says. A picture that did not
// arrive leaves its thing drawn.
import { artPath } from '../art.js';
import { FOODS } from '../data/foods.js';
import { NATURE_THINGS } from '../data/base.js';
import { WELL } from '../data/well.js';
import { berriesIn } from './basketful.js';
import { crystalRow } from './crystals.js';
import { hearth } from './hearth.js';
import { NOTICES, written } from './notices.js';
import { createLate } from './late.js';

const WAIT = 1500; // ms the home waits for the pictures; what comes later is painted in its place then (late.js)
// scripts/draw-toys.py; a game that is not here yet shows its drawn toy (toys.js)
const TOYS = ['pyramid', 'compare', 'lovers', 'articles', 'trio', 'clock', 'gems', 'pairs', 'path', 'maze', 'kitchen', 'sudoku', 'bridge', 'sentence', 'story', 'builder', 'ride', 'race', 'ember', 'treasure', 'double', 'dig', 'hike', 'slice', 'tidy', 'gears', 'ball'];
const FILES = {
    ...Object.fromEntries(['basket', 'basket-front', 'hearth', 'copper-pot', 'spoon', 'lectern', 'lantern', 'ember-lantern', 'list', 'slate', 'book-red', 'book-blue', 'book-yellow', 'berry', 'map',
        'nest', 'goals', 'kite', 'tunnel', ...[1, 2, 3, 4, 5].map((n) => `crystal-${n}`), ...TOYS.map((id) => `toy-${id}`), ...Object.keys(FOODS).map((id) => `food-${id}`)].map((id) => [id, `things/${id}`])),
    chest: 'adventure/chest-open',
    ...Object.fromEntries(Object.entries(NATURE_THINGS).map(([chapter, file]) => [`nature-${chapter}`, file])),
    marks: 'kit/marks',
    well: 'farm/well',
    'bucket-full': 'farm/bucket-full',
};
const arrived = new Map(); // name -> address of its picture on this device: under its own address the browser would ask the network once more wherever it is hung up, and without one a thing is a broken picture
let coming = null; // while some are on their way

/** Fetches the pictures that are not there yet; one that failed is asked for again the next time. Resolves when all have come, or after a short while in any case. */
export function loadThings() {
    const missing = Object.entries(FILES).filter(([name]) => !arrived.has(name));
    if (missing.length) coming ??= Promise.all(missing.map(async ([name, file]) => {
        try {
            const src = URL.createObjectURL(await (await fetch(artPath(file))).blob());
            await Object.assign(new Image(), { src }).decode();
            arrived.set(name, src);
            late.paint();
        } catch { /* it stays drawn */ }
    })).then(() => { late.paint(); late.close(); coming = null; });
    return Promise.race([coming, new Promise((done) => setTimeout(done, WAIT))]);
}

// the well of the cavern, without its roof: the posts end where that began; a full bucket stands on its rim
const WELL_WIDE = 104, WELL_HIGH = WELL_WIDE / WELL.shape, atWell = ([x, y]) => [(x - 0.5) * WELL_WIDE, (y - 1) * WELL_HIGH];
function caveWell() {
    const cut = Math.floor(WELL.eaves * 460) + 6, [drum, axle] = atWell(WELL.drum), [, water] = atWell(WELL.mouth);
    return `<svg x="${-WELL_WIDE / 2}" y="${(cut / 460 - 1) * WELL_HIGH}" width="${WELL_WIDE}" height="${(1 - cut / 460) * WELL_HIGH}" viewBox="0 ${cut} 333 ${460 - cut}" preserveAspectRatio="none"><image href="${arrived.get('well')}" width="333" height="460" preserveAspectRatio="none"/></svg>
        ${WELL.posts.map(([left, right]) => { const [x, y] = atWell([(left + right) / 2, WELL.eaves + 0.014]); return `<ellipse cx="${x}" cy="${y}" rx="${((right - left) / 2 - 0.004) * WELL_WIDE}" ry="1.7" fill="#b08a62" stroke="#33251a" stroke-width="1"/>`; }).join('')}
        <path d="M${drum} ${axle + 3}V${water + 8}" stroke="#33251a" stroke-width="2.4"/><path d="M${drum} ${axle + 3}V${water + 8}" stroke="#c4a878" stroke-width="1.2"/>${put('bucket-full', 27, 27, 27)}`;
}

/** One picture `width` wide whose foot stands `up` above the ground, its middle at x. */
const put = (name, width, x = 0, up = 0, extra = '') =>
    `<image href="${arrived.get(name)}" x="${x - width / 2}" y="${-up - 400}" width="${width}" height="400" preserveAspectRatio="xMidYMax meet"${extra}/>`;

const BY_RIM = [[2, 24], [-19, 27], [20, 27]]; // the first one lies in front

// the ember lantern's cord up to the rock, and its glow
const EMBER_LIGHT = `<path d="M0 -46V-83" fill="none" stroke="#3a2418" stroke-width="2.6" stroke-linecap="round"/><path d="M0 -46V-82" fill="none" stroke="#c98f4e" stroke-width="1" stroke-linecap="round"/>
    <radialGradient id="base-emberlight"><stop offset="0.2" stop-color="#ffd890" stop-opacity="0.8"/><stop offset="1" stop-color="#ff9c4a" stop-opacity="0"/></radialGradient><circle class="base-emberglow" cx="0" cy="-17" r="40" fill="url(#base-emberlight)" opacity="0.5"/>`;

/** The lantern burns in a colour: its light fades into the air round it, and what the painter saw through the glass takes that colour on. */
const inColour = (color) => { const id = `base-light-${color.slice(1)}`; return `<radialGradient id="${id}"><stop offset="0.12" stop-color="${color}" stop-opacity="0.85"/><stop offset="0.4" stop-color="${color}" stop-opacity="0.42"/><stop offset="0.7" stop-color="${color}" stop-opacity="0.12"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
    <circle cx="0" cy="-31" r="38" fill="url(#${id})"/>${put('lantern', 35)}<ellipse cx="0" cy="-29" rx="11.5" ry="13" fill="${color}" style="mix-blend-mode:color"/><ellipse cx="0" cy="-27" rx="9" ry="10" fill="url(#${id})" opacity="0.6"/>`; };

// needs: the pictures without which the thing stays drawn; svg(state): as in things.js
const PAINTED = {
    basket: {
        needs: ['basket', 'basket-front', 'berry'],
        // what a dragon likes best leans at the rim, before the berries
        svg: ({ food = 0, treats = [] } = {}) => put('basket', 78) + berriesIn(food).map(([x, y]) => put('berry', 15, x, y - 12)).join('')
            + treats.slice(0, BY_RIM.length).map((id, i) => (arrived.has(`food-${id}`) ? put(`food-${id}`, 20, ...BY_RIM[i]) : '')).reverse().join('') + put('basket-front', 78),
    },
    well: { needs: ['well', 'bucket-full'], svg: caveWell },
    pot: { needs: ['hearth', 'copper-pot', 'spoon'], svg: () => hearth(put) },
    chest: { needs: ['chest', 'toy-ball', 'kite'], svg: () => `${put('kite', 32, 34, 50)}${put('chest', 104)}${put('toy-ball', 30, 33, -2)}` },
    lectern: { needs: ['lectern'], svg: () => put('lectern', 104) },
    slate: {
        needs: ['slate', 'book-red', 'book-blue', 'book-yellow'],
        svg: ({ learning = 1 } = {}) => put('slate', 84) + ['book-red', 'book-blue', 'book-yellow'].slice(0, Math.round(learning * 3)).map((name, i) => put(name, 46, 5 + i * 4, i * 13 - 2)).join(''),
    },
    map: { needs: ['map'], svg: () => put('map', 56, 0, 1) },
    camera: { needs: ['marks'], svg: () => `<svg x="-33" y="-63" width="66" height="66" viewBox="768 0 96 96"><image href="${arrived.get('marks')}" width="1056" height="96"/></svg>` }, // the ninth mark of the sheet (kit.json)
    nest: { needs: ['nest'], svg: () => put('nest', 112, 0, -4) },
    goals: { needs: ['goals'], svg: ({ done = [] } = {}) => put('goals', NOTICES.wide) + written(done) },
    lantern: { needs: ['lantern'], svg: ({ color = '#ffd66b' } = {}) => inColour(color) },
    emberlamp: { needs: ['ember-lantern'], svg: () => EMBER_LIGHT + put('ember-lantern', 36) },
    list: { needs: ['list'], svg: () => put('list', 58) },
    berry: { needs: ['berry'], svg: () => put('berry', 24) },
    ...Object.fromEntries(Object.entries(FOODS).map(([id, { wide = 22 }]) => [id, { needs: [`food-${id}`], svg: () => put(`food-${id}`, wide) }])),
    tunnel: { needs: ['tunnel'], svg: () => put('tunnel', 120) },
    crystals: {
        needs: ['crystal-1', 'crystal-2', 'crystal-3', 'crystal-4', 'crystal-5'],
        // where one is missing there is a hollow in the stone
        svg: ({ found = [false, false, false, false] } = {}) => crystalRow(found.length).map(({ x, foot, wide }, index) => (found[index]
            ? put(`crystal-${1 + (index % 5)}`, wide, x, -foot)
            : `<ellipse cx="${x}" cy="${foot - 1}" rx="7" ry="2.2" fill="#2a1a12" opacity="0.3"/>`)).join(''),
    },
    nature: { needs: [], svg: ({ chapter } = {}) => (arrived.has(`nature-${chapter}`) ? `<image href="${arrived.get(`nature-${chapter}`)}" x="-32" y="-68" width="64" height="68" preserveAspectRatio="xMidYMax meet"/>` : null) }, // as large as its box lets it be: a cactus is taller than wide
    toy: { needs: [], svg: ({ game } = {}) => (arrived.has(`toy-${game}`) ? put(`toy-${game}`, 64) : null) },
};

/** The inside of the thing's picture, or null where it has to be drawn. */
export function paintedThing(id, state) {
    const thing = PAINTED[id];
    return thing?.needs.every((name) => arrived.has(name)) ? thing.svg(state) : null;
}

const late = createLate(paintedThing, (mark) => document.querySelector(`svg[data-late="${mark}"]`));

/** For the <svg> of a thing that has to be drawn: the mark by which it is found once its pictures are there, or nothing if none are on their way. */
export const markLate = (id, state) => (coming && PAINTED[id] ? ` data-late="${late.mark(id, state)}"` : '');
