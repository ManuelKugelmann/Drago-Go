// How far a text has been read aloud, while it is being read: syllable tops are counted as they come, and at a rest the place is put right at the comma or
// full stop near by. Pure: measures of the voice go in (listen.js), never words or sound. It is a guess, so it is only shown, never judged.
import { DIP, GAP, OVER, PAUSE, QUIET, syllablesOf } from './reading.js';

const LATELY = 6 / GAP, AGAIN = 0.4 / GAP; // measures the room and the voice are judged by, and how often that is done
const NEAR = 0.3, LEAST = 2; // at a rest the next mark is taken when it is so near: a share of the syllables since the last one, or so many
const AHEAD = 1; // syllables it may run past a full stop before a rest was heard
const MARK = /[,;:.!?–…]["”“»'’)]*$/, STOP = /[.!?…]["”“»'’)]*$/;

/** words of a text, in order. -> [{ from, many: its syllables, mark: a rest is likely behind it, stop: a sentence ends }] */
export function countWords(words, subject = 'german') {
    let from = 0;
    return words.map((word) => {
        const many = /[\p{L}\p{N}]/u.test(word) ? Math.max(1, syllablesOf(word, subject)) : 0, one = { from, many, mark: MARK.test(word), stop: STOP.test(word) };
        from += many;
        return one;
    });
}

/** counted: countWords(). -> { hear({ loud, pitch }): how many syllables of the text have been read by now, all() } */
export function createFollower(counted) {
    const total = counted.reduce((sum, one) => sum + one.many, 0), marks = counted.filter((one) => one.mark).map(({ from, many, stop }) => ({ at: from + many, stop }));
    const raw = [];
    let at = 0, since = 0, line = QUIET, top = -Infinity, dip = Infinity, rising = true, still = 0, voiced = -Infinity, count = 0;

    function judge() {
        const sorted = [...raw].sort((a, b) => a - b), floor = sorted[Math.floor(sorted.length * 0.08)], high = sorted[Math.floor(sorted.length * 0.95)];
        line = Math.max(QUIET, floor + Math.min(OVER, (high - floor) * 0.4));
    }
    function rest() {
        const reach = Math.max(LEAST, (at - since) * NEAR), next = marks.filter((one) => one.at > since && Math.abs(one.at - at) <= reach).sort((a, b) => Math.abs(a.at - at) - Math.abs(b.at - at))[0];
        if (next) at = since = next.at;
    }
    function step() {
        const stop = marks.find((one) => one.stop && one.at > since)?.at ?? total;
        at = Math.min(total, Math.max(at, Math.min(at + 1, stop + AHEAD)));
    }
    return {
        hear({ loud, pitch }) {
            count += 1;
            raw.push(loud);
            if (raw.length > LATELY) raw.shift();
            if (count % AGAIN === 0 || count === 10) judge();
            if (pitch) voiced = count;
            const near = raw.slice(-3), now = near.reduce((sum, one) => sum + one, 0) / near.length;
            if (now > line) still = 0; else { still += 1; if (still === Math.round(PAUSE / GAP) && at > since) rest(); }
            if (rising) {
                top = Math.max(top, now);
                if (now < top - DIP) { rising = false; dip = now; if (top > line && count - voiced < 10) step(); }
            } else {
                dip = Math.min(dip, now);
                if (now > dip + DIP) { rising = true; top = now; }
            }
            return at;
        },
        total,
    };
}
