// The egg of this child, as the home needs it: what is stored, on the device (rules: care/egg.js).
import { hatched, inside, eggOf, warmed, warmthOf } from '../care/egg.js';
import { EGG, EGG_TEXT } from '../data/egg.js';
import { natureQuestion } from '../tasks/nature.js';
import { caughtUp } from './keeper.js';

/** load, update: of storage.js */
export async function createHatchery({ load, update }) {
    let egg = eggOf(await load('egg', null));
    const seen = [];
    let asked = 0;
    return {
        /** Reads it again: a game may have won embers for it meanwhile. */
        async reload() { await caughtUp(); egg = eggOf(await load('egg', null)); },
        lies: () => Boolean(egg.nest),
        dragon: () => inside(egg.nest),
        warmth: (now) => warmthOf(egg, now),
        /** What a dragon says about a game that was won, or '': the crystals are for everybody, embers for an egg only. */
        wonIn: (game) => (egg.nest || game === 'dig' ? EGG_TEXT.won[game] ?? '' : ''),
        /** A question about eggs and hatching, the next one about stones and minerals, as clear/ask.js wants it. */
        question(grade) {
            const { question, answer, choices, why, chapter } = natureQuestion({ work: asked++ % 2 ? 'minerals' : 'hatching', grade, random: Math.random, seen });
            return { text: question, answers: choices, right: choices.indexOf(answer), key: question, why, chapter };
        },
        /** The ember of one crystal goes into it. */
        async give(now) { egg = await update('egg', null, (stored) => warmed(stored, EGG.crystal, now)); },
        /** It has hatched. -> the new friend, as those from the map are stored */
        async hatch(now) {
            const { seed, look, ...dragon } = inside(egg.nest);
            egg = await update('egg', null, hatched);
            return { id: `${seed}-${now}`, ...dragon, seed, ...(look && { look }), since: now, hatched: true };
        },
    };
}
