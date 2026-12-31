// Whether a phone keeps up with a 3D scene. It uses the map's judge (map/quality.js) on the gaps between the
// pictures a scene draws, spell by spell.
import { isHeld } from '../fidelity.js';
import { AWAY_MS, COUNTS_MS, MIN_FRAMES, SPELL_MS, isFarTooSlow, isSlow } from '../map/quality.js';

/** What this visit has found out: once a scene was too slow, every scene stays flat. */
export const visit = { tooSlow: false };

/** ms at the start of a scene that say nothing about the phone: pictures and shaders are still being unpacked. */
export const WARM_MS = 3000;

/**
 * A step that is hardly seen (steps.js: hardlySeen) is taken sooner: under about 36 pictures a second. The map's own number is 25 ms
 * (map/quality.js); a scene moves with its dragon, which leaves out frames that come sooner than 14 ms (dragons/painted/canvas.js), so
 * a screen with 72 or 75 pictures a second shows every other one, 28 ms apart, and that is no slow phone.
 */
export const SOON_MS = 28.5;

/**
 * Takes the gaps between pictures that follow each other (ms) one by one: never the one after a rest, a scene that stands is not slow. -> { add(gap, soon) };
 * add returns true when two spells in a row were too slow, and counts anew; once it has said so, one far too slow spell is enough (the first step down is never taken for one heavy moment: it is kept for a week).
 * A spell is as long as the map's and has as many pictures at
 * least, so a phone at two pictures a second is judged too. soon: the next step down costs nothing one would see, so a spell is too slow above SOON_MS already.
 */
export function createPace() {
    let gaps = [], length = 0, slowSpells = 0, warming = WARM_MS, told = false;
    return {
        add(gap, soon = false) {
            if (!(gap > 0) || gap >= AWAY_MS || isHeld()) return false; // the app was away; a step held for developing is not judged, or the place would lie flat instead
            if (warming > 0) { warming -= gap; return false; }
            gaps.push(gap);
            length += Math.min(gap, COUNTS_MS);
            if (length < SPELL_MS || gaps.length < MIN_FRAMES) return false;
            slowSpells = told && isFarTooSlow(gaps) ? 2 : (soon ? isSlow(gaps, SOON_MS) : isSlow(gaps)) ? slowSpells + 1 : 0;
            gaps = [];
            length = 0;
            if (slowSpells < 2) return false;
            slowSpells = 0;
            told = true;
            return true;
        },
    };
}
