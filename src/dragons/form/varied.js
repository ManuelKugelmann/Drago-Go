// What a wild dragon has of its own besides its build: how things grow on it, its ears, eyes, teeth and tongue. Told by its own number, so the same dragon always has the same. Pure.
import { INSTEAD_OF, KIND_GROWTHS, TAKEN_BY } from '../../data/dragonGrowths.js';
import { EARS_BEFORE, EARS_OF, FACES, GROWS, KEEPS, OFTEN } from '../../data/dragonVaried.js';
import { hashText, seeded } from '../random.js';

/** What each kind has by nature: { part: way }, and what most of that is made of: that of its ridge. */
const TYPICAL = Object.fromEntries(Object.entries(KIND_GROWTHS).map(([species, kind]) => [species, { ...Object.fromEntries(Object.entries(kind).map(([part, words]) => [part, words.split(' ')])), made: kind.ridge.split(' ')[1] }]));

/**
 * seed: its number, species, category: 'ice' .. (data/dragons.js), look: what it was given so far, and what all of its kind have
 * -> { ridge?, crest?, crestOf? .., ears?, pupils?, pupilSize?, irisSize?, eyeCut?, teeth?, tongue? } for its look: only what differs from its kind
 */
export function variedAtBirth(seed, species, category, look = {}) {
    const own = {}, kind = TYPICAL[species], kept = KEEPS[species] ?? [];
    const other = (what, names) => { const chance = seeded((seed ^ hashText(`varied ${what}`)) >>> 0); return names.length && chance() * 100 < OFTEN[what] ? names[Math.floor(chance() * names.length)] : undefined; };
    for (const part of Object.keys(INSTEAD_OF)) {
        if (part === 'beard' || kept.includes(part) || look[TAKEN_BY[part]]) continue; // a beard comes with age, and an older part of its look may stand there already
        if (part === 'ears' && Object.hasOwn(EARS_BEFORE, look.horns ?? '')) { const ears = EARS_BEFORE[look.horns]; if (kind.ears?.[0] !== ears && kind.ears?.[0] !== 'none') own.ears = ears; continue; }
        const [way, material = kind.made] = kind[part] ?? [], names = part === 'ears' ? EARS_OF[category] ?? [] : GROWS[material]?.[part] ?? [], found = other(part, names.filter((name) => name !== way));
        if (!found) continue;
        own[part] = found;
        if (part !== 'ears' && !kind[part]) own[`${part}Of`] = material;
    }
    for (const what of Object.keys(FACES)) { const found = other(what, FACES[what]); if (found && !(what === 'pupils' && look.iris)) own[what] = found; } // a light iris has its own pupil
    return own;
}
