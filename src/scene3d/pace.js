// Whether a phone keeps up with a 3D scene. It uses the map's judge (map/quality.js) on the gaps between the
// pictures a scene draws, spell by spell.
import { SPELL_MS, isSlow } from '../map/quality.js';

/** What this visit has found out: once a scene was too slow, every scene stays flat. */
export const visit = { tooSlow: false };

/** ms at the start of a scene that say nothing about the phone: pictures and shaders are still being unpacked. */
export const WARM_MS = 3000;

/** A step that is hardly seen (steps.js: hardlySeen) is taken sooner, under about 40 pictures a second; the same number as the map's (map/quality.js). */
export const SOON_MS = 25;

/**
 * Takes the gaps between pictures that follow each other (ms) one by one. -> { add(gap, soon) }; add returns true when two spells in a row
 * were too slow, and counts anew. soon: the next step down costs nothing one would see, so a spell is too slow above SOON_MS already.
 */
export function createPace() {
    let gaps = [], length = 0, slowSpells = 0, warming = WARM_MS;
    return {
        add(gap, soon = false) {
            if (!(gap > 0)) return false;
            if (warming > 0) { warming -= gap; return false; }
            gaps.push(gap);
            if (gap < 400) length += gap; // a longer gap means the app was away; isSlow leaves it out too
            if (length < SPELL_MS) return false;
            slowSpells = (soon ? isSlow(gaps, SOON_MS) : isSlow(gaps)) ? slowSpells + 1 : 0;
            gaps = [];
            length = 0;
            if (slowSpells < 2) return false;
            slowSpells = 0;
            return true;
        },
    };
}
