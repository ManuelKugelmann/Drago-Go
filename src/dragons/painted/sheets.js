// Loads the painted sheets (public/art/dragons/), each once and only when a dragon of that species is to be seen.
import { BOXES } from '../../data/dragonArt.js';

const sheets = new Map(); // species -> { image, state: 'loading' | 'ready' | 'failed', ready: Promise<boolean> }

/** Whether this dragon has a painting. */
export const isPainted = (dragon) => Object.hasOwn(BOXES, dragon.species);

/** -> { image, state, ready } of a painted dragon; the first call starts loading. `ready` tells whether it worked. */
export function sheetOf(dragon) {
    let sheet = sheets.get(dragon.species);
    if (!sheet) {
        const image = new Image();
        image.src = `${import.meta.env.BASE_URL}art/dragons/${dragon.species}.webp`;
        sheet = { image, state: 'loading' };
        sheet.ready = image.decode().then(() => true, () => false).then((worked) => {
            sheet.state = worked ? 'ready' : 'failed';
            if (!worked) sheets.delete(dragon.species); // the next dragon of the species tries again
            return worked;
        });
        sheets.set(dragon.species, sheet);
    }
    return sheet;
}
