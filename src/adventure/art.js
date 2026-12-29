// Loads the painted pictures of a level (src/data/adventureArt.js). A picture that does not load is simply
// missing from the result, and the level is drawn in code there.
import { artPath } from '../art.js';
import { GROUND_ART, SMALL_ART, STANDING_ART, THING_ART, VOID_ART } from '../data/adventureArt.js';
import { statesOf } from './thingsArt.js';

const WAIT_MS = 2500; // a level never waits longer than this for its pictures
const loaded = new Map(); // name -> Promise<HTMLImageElement | null>, kept for the whole session

export function picture(name) {
    if (!loaded.has(name)) {
        loaded.set(name, new Promise((done) => {
            const image = new Image();
            image.onload = () => done(image);
            image.onerror = () => { loaded.delete(name); done(null); }; // tried again with the next level
            image.src = artPath(name);
        }));
    }
    return loaded.get(name);
}

// every picture name inside a table entry, however deep
const namesIn = (entry) => (typeof entry === 'string' ? [entry] : entry ? Object.values(entry).flatMap(namesIn) : []);

/** The names of the pictures a level needs: its things in all their states, and, unless it is seen as a painted landscape, its ground with what stands on it. */
export function artNames({ theme, things }, painted) {
    const of = things.map(({ kind, needs }) => statesOf(kind, { theme, needs }));
    const standing = Object.values(STANDING_ART[theme] ?? {}).map((entry) => entry.names), small = Object.values(SMALL_ART[theme] ?? {}).flat().map((entry) => entry.name);
    const void_ = things.some(({ kind }) => kind === 'void' || kind === 'captive') ? VOID_ART : [];
    return [...new Set([...namesIn(THING_ART.funkel), ...namesIn(of), ...void_, ...(painted ? [] : [...namesIn(GROUND_ART[theme]), ...namesIn(standing), ...small])])];
}

const found = (names, pictures) => new Map(names.map((name, n) => [name, pictures[n]]).filter(([, image]) => image));

/** names: of pictures. -> Map name -> picture, with whatever has loaded in time. */
export async function loadPictures(names) {
    const late = new Promise((done) => setTimeout(done, WAIT_MS, null));
    return found(names, await Promise.all(names.map((name) => Promise.race([picture(name), late]))));
}

/** The same with all that load at all, once the last one has loaded or failed: also those loadPictures did not wait for. */
export const wholeArt = async (names) => found(names, await Promise.all(names.map(picture)));

/** Draws a square picture with its foot at the bottom centre of a tile. size: width in tiles. */
export function drawStanding(ctx, image, px, py, T, size = 1) {
    const side = T * size;
    ctx.drawImage(image, px + (T - side) / 2, py + T * 0.96 - side, side, side);
}
