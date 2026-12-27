// What was gathered and what was cleared away today, on the device (rules: daily.js, care/materials.js).
import { gather, spend, validMaterials } from '../care/materials.js';
import { dailyHits, dailyPieces, littered, strikeDaily, validDaily } from './daily.js';
import { strike } from './heap.js';

/** load, update: of storage.js. today() -> the day as a number. */
export async function createRubbleBook({ load, update, today }) {
    let materials = validMaterials(await load('materials', null)), daily = await load('rubble', null);
    const book = () => validDaily(daily, today());
    return {
        materials: () => materials,
        /** Reads the purse again: something else may have filled or emptied it meanwhile. */
        async reload() { materials = validMaterials(await load('materials', null)); },
        /** What lies in an open cavern today: room: its id, view: which painting. -> { pieces, hits } */
        lies(room, view) { const pieces = dailyPieces(room, view, today()); return { pieces, hits: dailyHits(book(), room, pieces) }; },
        littered: (room, view) => littered(book(), room, dailyPieces(room, view, today())),
        /** A right answer at one of these pieces. -> { hits, gives } */
        async strike(room, view, id) {
            const { pieces, hits } = this.lies(room, view), done = strike(pieces, hits, id);
            daily = await update('rubble', null, (stored) => strikeDaily(validDaily(stored, today()), room, pieces, id));
            return done;
        },
        /** This goes into the purse. */
        async spend(price) { materials = await update('materials', null, (stored) => spend(stored, price)); },
        async gather(gives) { materials = await update('materials', null, (stored) => gather(stored, gives)); },
    };
}
