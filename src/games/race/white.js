// A land of the flight behind a portal in the land of the ice dragons, where snow lies on everything. Its snowy pictures are worked out once (kit/snowy.js), best while the child still solves the tasks before the flight.
// The flight never waits for them: until they are there, and where a land has no winter, it goes over the land of ice.
import { artPath } from '../../art.js';
import { RACE_GROUPS } from '../../data/raceGroups.js';
import { RACE_LANDS } from '../../data/raceLands.js';
import { copyOf, snowOn } from '../../kit/snow.js';
import { addressIn, madeOf, snowyAddress } from '../../kit/snowy.js';
import { isWinter, snowPoint, whitenPoint } from '../../kit/winter.js';
import { landInside, skyInside } from '../../map/outdoors.js';
import { breather } from './art.js';
import { HALF } from './track.js';

const WIDE = 22, ROWS = 24; // metres the picture of the way is wide (painted-ground.js); so many rows of it are whitened before the page may breathe
const PALE = 0.16, BLOWN = [0.6, 1.02], ENDS = [1.05, 1.6], WAVES = 0.13; // so much of its colour the trodden way loses; snow is blown over it from this share of its half on, and wholly from there; where it runs out into the meadow; how far that goes in and out
const smooth = (from, to, value) => { const t = Math.max(0, Math.min(1, (value - from) / (to - from))); return t * t * (3 - 2 * t); };

/** How much snow is blown over the trodden way, 0..1. across: from its middle (0) over its edge (1) into the meadow, which is white itself; along: 0..1 through the picture, which goes on over its ends. Pure. */
export function blownOver(across, along) {
    const turn = along * Math.PI * 2, wave = WAVES * (0.5 * Math.sin(turn * 3 + across) + 0.3 * Math.sin(turn * 7 + 2) + 0.2 * Math.sin(turn * 16 + across * 9));
    return smooth(BLOWN[0], BLOWN[1], across + wave) * (1 - smooth(ENDS[0], ENDS[1], across + wave)) * 0.8;
}

/** The picture of the way: its meadow is white, and snow is blown over its edges. */
async function trodden(picture) {
    const { canvas, ctx, width, height, all } = copyOf(picture), half = (width * HALF) / WIDE;
    for (let y = 0; y < height; y++) {
        for (let x = 0, i = y * width * 4; x < width; x++, i += 4) {
            const across = Math.abs(x + 0.5 - width / 2) / half;
            whitenPoint(all.data, i);
            snowPoint(all.data, i, -1, blownOver(across, y / height), PALE * (1 - smooth(...ENDS, across)));
        }
        if (y % ROWS === ROWS - 1) await breather();
    }
    ctx.putImageData(all, 0, 0);
    return Object.assign(canvas, { solid: true });
}

/** How snow lies on a picture here; all other ways are of kit/snowy.js. */
const HERE = { trodden, frost: (picture) => snowOn(picture, true), straw: (picture) => snowOn(picture, true, true) };
const liesOn = (art) => (/grass|reeds/.test(art) ? 'straw' : /fence|rock|boulder/.test(art) ? 'thing' : 'frost');

/** Every picture of a land, and how snow lies on it. across: the window is wider than high. -> [[picture, how], …]. Pure. */
export function dressOf({ painting, sheets, plants, far, row, rim = [], wood = [] }, across) {
    const names = [...plants, ...far, ...rim, row, ...wood.flatMap(({ kinds }) => kinds)].flatMap(([name]) => RACE_GROUPS[name]?.parts.map(([part]) => part) ?? [name]);
    return [[(across && painting.wide ? painting.wide : painting).art, 'land'], [sheets.way, 'trodden'], [sheets.ground, 'far'], ...[...new Set(names)].map((name) => [name, liesOn(name)])];
}

const MOUNTAINS = RACE_LANDS.ice.painting.wide.art; // behind the land of ice in a wide window: all else is white there already, but these have a green meadow at their foot
const made = new Map(); // land and shape of the window -> null while it is worked out, then { picture: address }
const wideNow = () => window.innerWidth > window.innerHeight;
const readyFor = (land) => made.get(`${land} ${wideNow()}`) ?? null;

/** kind: of the dragon that flies. -> the land it goes over in snow: its own in winter, that of ice, or null: no snow lies */
const snowyOf = (kind) => (isWinter(skyInside()) && RACE_LANDS[kind]?.snow ? kind : landInside(kind) === 'ice' ? 'ice' : null);

async function make(land) {
    const across = wideNow(), key = `${land} ${across}`, needed = land !== 'ice' ? dressOf(RACE_LANDS[land], across) : across ? [[MOUNTAINS, 'land']] : [];
    if (!needed.length || made.has(key)) return;
    made.set(key, null);
    const address = (art, how) => (HERE[how] ? snowyAddress(`${how} ${art}`, () => madeOf(art, HERE[how]), artPath(art)) : addressIn(art, how));
    const pictures = new Map();
    for (const [art, how] of needed) { // one after the other: all at once, their pieces of work would come in a heap
        pictures.set(art, await address(art, how));
        await breather();
    }
    made.set(key, pictures);
}

/** The flight of a dragon of this kind will begin soon. -> a promise, done when its snowy pictures are there */
export async function prepareWhite(kind) {
    const land = snowyOf(kind);
    if (land) await make(land);
}

/** -> { land, pictures: those worked out, or null where there are none yet }, or null: no snow lies */
export function whiteLand(kind) {
    const at = snowyOf(kind);
    if (!at) return null;
    const pictures = readyFor(at);
    if (!pictures) make(at).catch(() => {});
    if (at === 'ice' || !pictures) return { land: { ...RACE_LANDS.ice, place: 'ice' }, pictures: readyFor('ice') };
    const land = RACE_LANDS[at], { foot, ...colours } = land.snow;
    return { land: { ...land, sheets: { ...land.sheets, ...colours }, foot, sky: RACE_LANDS.ice.sky, place: 'ice' }, pictures }; // ice: the light of the hour on snow, and ivy in frost
}
