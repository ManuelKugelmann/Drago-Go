// The games in the land of the ice dragons (map/outdoors.js): their place is white there. Each picture is worked out once (kit/snowy.js), best before the game is opened: a game never waits for it.
import { artPath } from '../art.js';
import { WINTER_GAMES } from '../data/winterGames.js';
import { copyOf, snowOn } from '../kit/snow.js';
import { addressIn, madeOf, snowyAddress } from '../kit/snowy.js';
import { isWinter, snowPoint } from '../kit/winter.js';
import { skyInside } from '../map/outdoors.js';
import { paintingFor, snowedOf } from './place.js';

const loaded = async (src) => { const image = Object.assign(new Image(), { src }); await image.decode(); return image; };

/** The crown of a wall, a band that goes on and on: a cap of snow, here thicker and there thinner, that meets itself at the ends. */
function capped(picture) {
    const { canvas, ctx, width, height, all } = copyOf(picture), round = (2 * Math.PI) / width;
    for (let x = 0; x < width; x++) {
        const deep = height * (0.56 + 0.13 * Math.sin(x * round * 7) + 0.09 * Math.sin(x * round * 17 + 2));
        for (let y = 0; y < deep; y++) if (all.data[(y * width + x) * 4 + 3]) snowPoint(all.data, (y * width + x) * 4, -1, Math.min(1, (deep - y) / 3));
    }
    ctx.putImageData(all, 0, 0);
    return canvas;
}
/** cap: see above; straw: grass at a foot, dry, with snow on its blades and round them; all others are of kit/snowy.js */
const HERE = { cap: capped, straw: (picture) => snowOn(picture, true, true) };
const address = (art, how) => (HERE[how] ? snowyAddress(`${how} ${art}`, () => madeOf(art, HERE[how]), artPath(art)) : addressIn(art, how));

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
    if (game.id in WINTER_GAMES) { await worked(seenIn(game.id, window.innerWidth > window.innerHeight)); return; }
    const { art, near, how } = snowedOf(paintingFor(game.art, window.innerWidth, window.innerHeight));
    await Promise.all([art, near].map((layer) => layer && addressIn(layer, how)));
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
