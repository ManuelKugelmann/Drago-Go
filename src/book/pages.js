// What the dragon book shows, worked out from the child's friends. Pure.
import { CATEGORIES, SPECIES, SUBJECTS } from '../data/dragons.js';
import { growthOf } from '../care/growth.js';
import { hashText } from '../dragons/random.js';

/**
 * `growthByFriend` is the stored growth book ({ [friendId]: entry }, see src/care/growth.js).
 * -> { known, total, pages: [{ category, name, color, entries }] }, one page per category.
 * An entry of a species the child has befriended:
 *     { known: true, name, subject (its German name), count, level, dragon (the furthest grown friend), growth }
 * and of one not met yet: { known: false, dragon (a stand-in of that species, for its outline) }.
 */
export function bookPages(friends, growthByFriend = {}) {
    const bySpecies = new Map();
    for (const friend of friends ?? []) {
        if (!bySpecies.has(friend.species)) bySpecies.set(friend.species, []);
        bySpecies.get(friend.species).push(friend);
    }
    const entry = (species) => {
        const own = bySpecies.get(species.id);
        if (!own) return { known: false, dragon: { id: species.id, species: species.id, name: species.name, category: species.category, subject: species.subject, seed: hashText(species.id) } };
        const grown = own.map((friend) => ({ friend, ...growthOf(growthByFriend?.[friend.id]) })).sort((a, b) => b.growth - a.growth)[0];
        return { known: true, name: species.name, subject: SUBJECTS[species.subject].name, count: own.length, level: grown.level, growth: grown.growth, dragon: grown.friend };
    };
    const pages = Object.entries(CATEGORIES).map(([category, { name, color }]) => ({
        category, name, color, entries: SPECIES.filter((species) => species.category === category).map(entry),
    }));
    const known = pages.reduce((sum, page) => sum + page.entries.filter((each) => each.known).length, 0);
    return { known, total: SPECIES.length, pages };
}
