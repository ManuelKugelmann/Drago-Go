// Standing many things in one place, the most important first: each finds its room among those that stand already. Pure.
import { place } from './place.js';
import { posed } from './solids.js';

/**
 * standing: the solids that are there and do not move (walls, stones, where a dragon will stand).
 * wanted: [{ body, at, heading = 0, freedom, must = false, soft = false }], in the order of their importance; freedom as for place().
 *   must: it is never left out: where it finds no room it stays where it was wished.
 *   soft: it may touch its like (two clouds); everything else and it keep clear of each other.
 * -> for each of them { at, heading, moved, solids } where it stands, or null: it is left out.
 */
export function arrange(standing, wanted) {
    const hard = [...standing], softs = [];
    return wanted.map(({ body, at, heading = 0, freedom, must = false, soft = false }) => {
        const found = place(body, { at, heading }, soft ? hard : [...hard, ...softs], freedom) ?? (must ? { at, heading } : null);
        if (!found) return null;
        const solids = posed(body, found.at, found.heading);
        (soft ? softs : hard).push(...solids);
        return { at: found.at, heading: found.heading, moved: found.at[0] !== at[0] || found.at[2] !== at[2] || found.heading !== heading, solids };
    });
}