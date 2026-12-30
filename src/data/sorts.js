// "Wörter sortieren" (src/games/articles) with a German dragon: what is sorted in which grade. The items, their groups and why they belong there are those of the tasks
// (tasks/german-1-4.js, german-5-13.js, why.js); a kind comes a year after the tasks have begun with it, so a class has had it.

/** What the dragon asks; the text itself stands on the board. before: what stands in front of it there. */
export const SORTS = {
    article: { ask: 'der, die oder das?', before: '___ ' },
    wordKind: { ask: 'Welche Wortart ist das?' },
    tenseTime: { ask: 'Wann passiert das?' },
    sentenceKind: { ask: 'Welche Satzart ist das?' },
    sentencePart: { ask: 'Was steht in [ ]?' },
    tense: { ask: 'Welche Zeit ist das?' },
    wordKindMore: { ask: 'Welche Wortart ist das?' },
    textKind: { ask: 'Welche Textsorte ist das?' },
    argument: { ask: 'Behauptung, Begründung oder Beispiel?' },
    clauseKind: { ask: 'Welcher Nebensatz ist das?' },
    styleDevice: { ask: 'Welches Stilmittel ist das?' },
    register: { ask: 'Welche Sprache ist das?' },
};

export const SORTS_BY_GRADE = [
    { from: 1, kinds: ['article'] },
    { from: 2, kinds: ['article', 'wordKind'] },
    { from: 4, kinds: ['wordKind', 'tenseTime', 'sentenceKind'] },
    { from: 5, kinds: ['wordKind', 'tenseTime', 'sentencePart', 'sentenceKind'] },
    { from: 6, kinds: ['sentencePart', 'tense', 'wordKindMore', 'textKind'] },
    { from: 7, kinds: ['tense', 'wordKindMore', 'clauseKind', 'textKind', 'argument'] },
    { from: 10, kinds: ['wordKindMore', 'clauseKind', 'styleDevice'] },
    { from: 11, kinds: ['clauseKind', 'styleDevice', 'register'] },
];

/** A sign has room for so many letters in a row: groups with longer names are not asked here. */
export const LONGEST_ON_A_SIGN = 13;
/** The board has room for so many letters: a longer sentence is not sorted here. */
export const LONGEST_ON_THE_BOARD = 45;
