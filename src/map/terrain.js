// Map data -> dragon category. Pure: gets the map features under a point
// (OpenMapTiles schema: layer + class) and says which category lives there.

const BY_CLASS = {
    ice: 'ice',
    sand: 'desert',
    wood: 'forest',
    rock: 'mountain',
    wetland: 'water',
    ember: 'fire' // only in the hollow world
};

const BY_LAYER = {
    water: 'water',
    waterway: 'water',
    park: 'forest'
};

/**
 * features: [{ layer: 'landcover', class: 'wood' }, …], topmost first.
 * Returns the category id, or null when the terrain says nothing (road, house, meadow).
 */
export function categoryFromTerrain(features) {
    for (const f of features) {
        const category = (f.layer === 'landcover' && BY_CLASS[f.class]) || BY_LAYER[f.layer];
        if (category) return category;
    }
    return null;
}

const isCover = ({ layer }) => layer === 'landcover';
/** Rock lies under the whole hollow world (scripts/area/invent/hollow.mjs), also under its meadows: there it says something only where nothing covers it. features: topmost first, or null -> the same without that rock */
export function aboveRock(features) {
    const covers = features?.filter(isCover) ?? [], floor = covers.at(-1);
    return covers.length > 1 && floor.class === 'rock' ? features.filter((one) => one !== floor) : features;
}

/** Share of dragons that follow the terrain. The rest is chance, so the mix stays colourful. */
export const TERRAIN_SHARE = 0.7;

/** Decides for a spawn whether the terrain counts (fixed per dragon, from its seed). */
export function followsTerrain(seed) {
    return (seed >>> 8) % 100 < TERRAIN_SHARE * 100;
}
