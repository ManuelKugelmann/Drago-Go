// The dragon the void holds in a place, pure: one of the place's own kind, for everybody the same one, and not of the child's own species
// where the kind has another.
import { pickSpecies } from '../data/dragons.js';

/** island: of readIsland(). own: the species of the child's dragon. -> the dragon held there, as dragonImage() takes it; null where none is held. */
export function heldDragon(island, own = null) {
    if (!island.held) return null;
    const roll = [...island.id].reduce((sum, sign) => (sum * 31 + sign.charCodeAt(0)) % 997, 7) / 997;
    const species = pickSpecies(roll, island.held, own ? [own] : []);
    return { species: species.id, category: species.category, seed: 1 };
}
