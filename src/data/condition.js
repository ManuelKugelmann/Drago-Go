// The words for how a dragon is doing (care/condition.js).

/** By how far it has grown, 0..2; said after its kind ("Feuerdrache · jung"), so a word is enough. */
export const AGES = [
    { below: 0.34, name: 'klein' },
    { below: 0.78, name: 'jung' },
    { below: 1.4, name: 'groß' },
    { below: Infinity, name: 'weise' },
];

/** What it is like by nature (NATURES in dragonMoods.js). */
export const NATURE_WORDS = { calm: 'gemütlich', happy: 'fröhlich', proud: 'stolz', curious: 'neugierig', shy: 'schüchtern' };
/** Said instead of it while it rests, worn out. */
export const WORN_OUT = 'schlapp';

export const daysText = (days) => (days === 1 ? 'Heute ist mein erster Tag bei dir!' : `Ich bin schon ${days} Tage bei dir.`);

/** What it needs, one after the other on its board: mark: in kit/outlines.js, word: for screen readers. */
export const NEEDS = [
    { id: 'food', mark: 'berry', word: 'Satt' },
    { id: 'play', mark: 'ball', word: 'Gespielt' },
    { id: 'energy', mark: 'moon', word: 'Wach' },
    { id: 'learning', mark: 'pencil', word: 'Gelernt' },
    { id: 'explore', mark: 'compass', word: 'Entdeckt' },
];
/** Below this a bar shows that it is time. */
export const SOON = 50;
