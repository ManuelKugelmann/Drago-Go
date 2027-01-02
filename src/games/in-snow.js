// The games in the land of the ice dragons (map/outdoors.js): their place is white there. Each picture is worked out once (kit/snowy.js), best before the game is opened: a game never waits for it.
import { artPath } from '../art.js';
import { WINTER_GAMES } from '../data/winterGames.js';
import { inSnow } from '../encounter/bare-snow.js';
import { copyOf, snowOn } from '../kit/snow.js';
import { madeOf, snowyAddress } from '../kit/snowy.js';
import { isWinter, snowPoint } from '../kit/winter.js';
import { skyInside } from '../map/outdoors.js';
import { paintingFor, snowedOf } from './place.js';

const loaded = async (src) => { const image = Object.assign(new Image(), { src }); await image.decode(); return image; };

const THICK = 0.05; // of its length: so high at most is the snow on a wall, however high its stones are
/** The crown of a wall, a band that goes on and on: a cap of snow, here thicker and there thinner, that meets itself at the ends. */
function capped(picture) {
    const { canvas, ctx, width, height, all } = copyOf(picture), round = (2 * Math.PI) / width, thick = Math.min(height, width * THICK);
    const over = all.data.findIndex((value, i) => i % 4 === 3 && value > 128), first = Math.floor(over / 4 / width); // the row where its highest stone begins
    for (let x = 0; x < width; x++) {
        const deep = first + thick * (0.56 + 0.13 * Math.sin(x * round * 7) + 0.09 * Math.sin(x * round * 17 + 2));
        for (let y = 0; y < deep; y++) if (all.data[(y * width + x) * 4 + 3]) snowPoint(all.data, (y * width + x) * 4, -1, Math.min(1, (deep - y) / 3));
    }
    ctx.putImageData(all, 0, 0);
    return canvas;
}
const SWEPT = { from: 0.8, wide: 0.07, top: 0.1, waves: [[3, 0.03], [5, 0.022], [11, 0.012]] }; // snow begins there on the way from the middle of a stone to its edge, and lies wholly so much further on; so much nearer the middle at its upper side; how its edge goes in and out: [how often around, how far]
const TURNS = 180; // so many directions the edge of a stone is measured in
/** A stone with a number on it, seen from above (boards/step-…): snow round the edge of its top, its middle swept. */
function swept(picture, art) {
    const { canvas, ctx, width, height, all: { data }, all } = copyOf(picture), reach = new Float32Array(TURNS), turn = art.charCodeAt(art.length - 1);
    const each = (paint) => {
        for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i += 4) {
            if (data[i + 3] < 200 || data[i] < 120 || data[i] < data[i + 2] - 8) continue; // its dark side, and the water round it
            const [right, down] = [x - width / 2, y - height / 2], angle = Math.atan2(down, right);
            paint(i, Math.hypot(right, down), angle, Math.floor((angle / (2 * Math.PI) + 0.5) * TURNS) % TURNS);
        }
    };
    each((i, far, angle, at) => { reach[at] = Math.max(reach[at], far); });
    each((i, far, angle, at) => {
        const wave = SWEPT.waves.reduce((sum, [often, much], n) => sum + much * Math.sin(angle * often + turn * (n + 2)), 0), from = SWEPT.from + wave + SWEPT.top * Math.sin(angle);
        snowPoint(data, i, -1, Math.max(0, Math.min(1, (far / reach[at] - from) / SWEPT.wide)));
    });
    ctx.putImageData(all, 0, 0);
    return canvas;
}
/** cap, swept: see above; straw: grass at a foot, dry, with snow on its blades and round them; all others are of kit/snowy.js */
const HERE = { cap: capped, swept, straw: (picture) => snowOn(picture, true, true) };
const address = (art, how) => (HERE[how] ? snowyAddress(`${how} ${art}`, () => madeOf(art, (picture) => HERE[how](picture, art)), artPath(art)) : inSnow(art, how));

/** things: as in data/winterGames.js. -> a promise of [[name, address or null], …] */
const worked = (things) => Promise.all(Object.entries(things).map(async ([name, thing]) => [name, thing && await address(...thing)]));
const seenIn = (id, across) => ({ ...WINTER_GAMES[id].always, ...WINTER_GAMES[id][across ? 'across' : 'upright'] });

/** game: of games.js. -> whether what is seen behind it can be white: it lies under the open sky, and not in ice or sand */
export const turnsWhite = ({ id, art }) => id in WINTER_GAMES || snowedOf({ art }) !== null;
/** -> whether it is so now */
export const snowLies = (game) => isWinter(skyInside()) && turnsWhite(game);

/** The game will be opened soon, after the tasks before it: its snowy pictures are worked out meanwhile. friend: who plays, for a game in the land of its kind. -> a promise, done when they are there */
export async function prepareSnow(game, friend = null) {
    if (game.id === 'race') return friend && (await import('./race/white.js')).prepareWhite(friend.category);
    if (!snowLies(game)) return;
    if (game.id in WINTER_GAMES) await worked(seenIn(game.id, window.innerWidth > window.innerHeight));
    for (const art of [game.art, game.end].filter(Boolean)) { // the one behind the game first
        const behind = snowedOf(paintingFor(art, window.innerWidth, window.innerHeight));
        if (behind) await Promise.all([behind.art, behind.near].map((layer) => layer && inSnow(layer, behind.how)));
    }
}

/**
 * node: what has the properties of the game with this id. across: the window is wider than high. -> hang(): puts the snowy pictures there, all at once, if they are
 * worked out by then; if not, this round stays green, and the next one finds them.
 */
export function snowFor(node, id, across) {
    let done = null;
    const put = (all) => { for (const [name, src] of all) node.style.setProperty(`--${name}`, src ? `url("${src}")` : 'none'); };
    if (isWinter(skyInside())) worked(seenIn(id, across)).then((all) => { done = all; });
    return async () => {
        if (!done) return;
        await Promise.allSettled(done.map(([, src]) => src && loaded(src))); // as short as with the green ones
        put(done);
        worked(seenIn(id, !across)).then(put); // for a window that is turned
    };
}
