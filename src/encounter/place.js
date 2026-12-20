// Which scene stands behind a dragon: the surroundings on the map decide, the dragon's own home is the
// fallback. Pure – gets the map features under the dragon (OpenMapTiles schema: layer + class), topmost first.
import { categoryFromTerrain } from '../map/terrain.js';

const MEADOW = new Set(['grass', 'farmland']);

/** -> scene id from the map, or null when the map says nothing useful there (a road, nothing loaded). */
export function sceneFromTerrain(features) {
    for (const feature of Array.isArray(features) ? features : []) {
        const home = categoryFromTerrain([feature]);
        if (home) return home;
        if (feature.layer === 'building' || feature.layer === 'landuse') return 'town';
        if (feature.layer === 'landcover' && MEADOW.has(feature.class)) return 'meadow';
    }
    return null;
}

/** -> the scene to show: the surroundings if known and drawable, else where this kind of dragon lives. */
export function sceneFor(features, category, scenes) {
    const here = sceneFromTerrain(features);
    if (here && scenes[here]) return here;
    return scenes[category] ? category : 'meadow';
}
