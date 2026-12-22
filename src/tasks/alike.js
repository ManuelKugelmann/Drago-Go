// Words that could be taken for each other. A word of the lists (src/data/words.js, english.js) may carry
// `also`: { en: [...], it: [...] } – other words of that language that are right for it, too ("schwer" is heavy,
// and also difficult). Every task and game deals its wrong answers and lays its boards through here, so an
// answer that is right is never offered as a wrong one. Pure.

const fitting = (word, field) => [word[field], ...(word.also?.[field] ?? [])].filter(Boolean); // a word without this language fits nothing

/** Could one of the two words stand for the other in `field`: the same word, the same text, or a text that fits both? */
export const alike = (a, b, field) => a.de === b.de || fitting(a, field).includes(b[field]) || fitting(b, field).includes(a[field]);

/** The words of `list` that are safe as wrong answers beside `word`. */
export const unlike = (word, list, field) => list.filter((each) => each !== word && !alike(word, each, field));

/** `list` without every word that is alike to one before it: a board on which each card has one partner only. */
export function apart(list, field) {
    // of the words kept so far: their German, their text, and every text that fits them – `alike` in one pass
    const names = new Set(), texts = new Set(), fits = new Set();
    return list.filter((word) => {
        const own = fitting(word, field);
        if (names.has(word.de) || fits.has(word[field]) || own.some((text) => texts.has(text))) return false;
        names.add(word.de);
        for (const text of own) fits.add(text);
        if (word[field]) texts.add(word[field]);
        return true;
    });
}
