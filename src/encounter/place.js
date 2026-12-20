// Which scene stands behind a dragon: the surroundings on the map decide, the dragon's own home is the
// fallback. Pure – gets the map features under the dragon (OpenMapTiles schema: layer + class), topmost first.
import { categoryFromTerrain } from '../map/terrain.js';

const MEADOW = new Set(['grass', 'farmland']);

/**
 * -> scene id from the map, or null when the map says nothing useful there (a road, nothing loaded).
 * A house wins, then whatever is a dragon home anywhere in the pile (a wood or a park lies under its own
 * grass), then built-up land, then open grass.
 */
export function sceneFromTerrain(features) {
    const pile = Array.isArray(features) ? features : [];
    if (pile.some((feature) => feature.layer === 'building')) return 'town';
    const home = categoryFromTerrain(pile);
    if (home) return home;
    if (pile.some((feature) => feature.layer === 'landuse')) return 'town';
    if (pile.some((feature) => feature.layer === 'landcover' && MEADOW.has(feature.class))) return 'meadow';
    return null;
}

/** -> the scene to show: the surroundings if known and drawable, else where this kind of dragon lives. */
export function sceneFor(features, category, scenes) {
    const here = sceneFromTerrain(features);
    if (here && scenes[here]) return here;
    return scenes[category] ? category : 'meadow';
}
