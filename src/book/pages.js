// What the dragon book shows, worked out from the child's friends. Pure.
import { CATEGORIES, SPECIES, SUBJECTS } from '../data/dragons.js';
import { savedSecrets } from '../adventure/rules.js';
import { ABILITIES } from '../data/abilities.js';
import { away, foundCount } from '../care/explore.js';
import { growthOf } from '../care/growth.js';
import { ISLANDS } from '../data/islands.js';
import { hashText } from '../dragons/random.js';

/**
 * `growthByFriend` is the stored growth book ({ [friendId]: entry }, see src/care/growth.js).
 * `adventureByFriend` is the stored adventure book ({ [friendId]: save }, see src/adventure/rules.js).
 * `explore` is the stored book of the exploring dragons (src/care/explore.js), `now` the time it is read for.
 * -> { known, total, crystals (how many glitter crystals one dragon can find), pages: [{ category, name, color, can (what this kind is good at in the adventure), entries }] },
 *    one page per category.
 * An entry of a species the child has befriended:
 *     { known: true, name, subject (its German name), count, level, dragon (the furthest grown friend), growth,
 *       crystals (the most glitter crystals one friend of this species has found),
 *       discoveries (how often friends of this species were found on a trip), away (the shown dragon is exploring) }
 * and of one not met yet: { known: false, dragon (a stand-in of that species, for its outline) }.
 */
export function bookPages(friends, growthByFriend = {}, adventureByFriend = {}, explore = null, now = 0) {
    const awayId = away(explore, now)?.friendId ?? null;
    const crystalsOf = (friend) => {
        const found = savedSecrets(adventureByFriend?.[friend.id]);
        return ISLANDS.filter((level) => found[level.id]).length;
    };
    const bySpecies = new Map();
    for (const friend of friends ?? []) {
        if (!bySpecies.has(friend.species)) bySpecies.set(friend.species, []);
        bySpecies.get(friend.species).push(friend);
    }
    const entry = (species) => {
        const own = bySpecies.get(species.id);
        if (!own) return { known: false, dragon: { id: species.id, species: species.id, name: species.name, category: species.category, subject: species.subject, seed: hashText(species.id) } };
        const grown = own.map((friend) => ({ friend, ...growthOf(growthByFriend?.[friend.id]) })).sort((a, b) => b.growth - a.growth)[0];
        return { known: true, name: species.name, subject: SUBJECTS[species.subject].name, count: own.length, level: grown.level, growth: grown.growth, dragon: grown.friend, crystals: Math.max(...own.map(crystalsOf)),
            discoveries: own.reduce((sum, friend) => sum + foundCount(explore, friend.id), 0), away: grown.friend.id === awayId };
    };
    const pages = Object.entries(CATEGORIES).map(([category, { name, color }]) => ({
        category, name, color, can: ABILITIES[category]?.can ?? '', entries: SPECIES.filter((species) => species.category === category).map(entry),
    }));
    const known = pages.reduce((sum, page) => sum + page.entries.filter((each) => each.known).length, 0);
    return { known, total: SPECIES.length, crystals: ISLANDS.length, pages };
}
