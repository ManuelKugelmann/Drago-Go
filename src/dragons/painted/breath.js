// How much of its time the page spends on painting live dragons. Where several stand about on a slow processor they fill all of it, however simple the pictures are; then those that only breathe may wait a little longer for their next one (stir.js, calmGap). Pure.

const SPELL = 1000, AWAY = 3000; // ms: so long is looked at in one go; after a longer rest it begins anew
const MUCH = 0.45, LITTLE = 0.22; // of that time: from there on it is short of breath, and under there no longer. They lie so far apart because the dragons take a third less once it is

export function createBreath() {
    let from = null, spent = 0, short = false;
    return {
        /** Whether that is too much just now. */
        short: () => short,
        /** at: when a picture was begun, took: how long it took, ms */
        add(at, took) {
            if (from === null || at - from > AWAY) { from = at; spent = took; short = false; return; }
            spent += took;
            if (at - from < SPELL) return;
            short = spent / (at - from) > (short ? LITTLE : MUCH);
            from = at;
            spent = 0;
        },
    };
}
