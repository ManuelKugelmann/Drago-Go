// The words for how a dragon is doing (care/condition.js).

/** By how far it has grown, 0..1. */
export const AGES = [
    { below: 0.34, name: 'Drachenkind' },
    { below: 0.78, name: 'junger Drache' },
    { below: Infinity, name: 'großer Drache' },
];

/** What it is like by nature (NATURES in dragonMoods.js). */
export const NATURE_WORDS = { calm: 'gemütlich', happy: 'fröhlich', proud: 'stolz', curious: 'neugierig', shy: 'schüchtern' };

export const daysText = (days) => (days === 1 ? 'Heute ist mein erster Tag bei dir!' : `Ich bin schon ${days} Tage bei dir.`);
export const marksText = { berries: (have, all) => `Satt: ${have} von ${all}`, slates: (have, all) => `Gelernt: ${have} von ${all}` };
