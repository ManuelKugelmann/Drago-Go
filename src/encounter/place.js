// Which painted place stands behind a dragon that is met on the map: one like the surroundings there. Lava, ice caves and deserts are
// not among them, those belong to the caverns. Pure – gets the map features under a point (OpenMapTiles schema: layer + class), topmost first.
import { categoryFromTerrain } from '../map/terrain.js';
import { createFrame } from '../map/tiles/frame.js';

const OPEN = { grass: 'meadow', farmland: 'field' };
const LIKE = { forest: 'forest', water: 'water', mountain: 'mountain', ice: 'mountain' }; // a glacier lies in the mountains; sand is a pit or a playground here
const RUNNING = new Set(['river', 'stream', 'canal', 'ditch', 'drain']); // classes of the layer water; the layer waterway runs always
const WET = ['river', 'water'];
const NEAR_M = 25, ROUND = 8; // so far around the dragon, at so many spots

/** Water that stands (a lake, a pond) or water that runs: the lake under its waterfall, or the bank of a river. A stream that ends in a lake is a lake there; a moor is as low and green as a bank. */
function waterOf(pile) {
    return pile.some((feature) => feature.layer === 'water' && !RUNNING.has(feature.class)) ? 'water' : 'river';
}

/**
 * -> scene id from the map, or null when the map says nothing useful there (a road, nothing loaded).
 * A house wins, then wood, park, water and rock anywhere in the pile (they lie under their own grass), then built-up land, then what lies on top of the open land: grass or a field.
 */
export function sceneFromTerrain(features) {
    const pile = Array.isArray(features) ? features : [];
    if (pile.some((feature) => feature.layer === 'building')) return 'town';
    const wild = LIKE[categoryFromTerrain(pile)];
    if (wild) return wild === 'water' ? waterOf(pile) : wild;
    if (pile.some((feature) => feature.layer === 'landuse')) return 'town';
    const land = pile.find((feature) => feature.layer === 'landcover' && OPEN[feature.class]);
    return land ? OPEN[land.class] : null;
}

/** here: what lies under the dragon; near: what lies at a few spots around it. On open land the water close by is what a child sees. */
export function sceneOf(here, near = []) {
    const own = sceneFromTerrain(here), around = near.map(sceneFromTerrain).filter(Boolean);
    if (own && !Object.values(OPEN).includes(own)) return own;
    const often = (scene) => around.filter((one) => one === scene).length, wet = WET.filter(often).sort((a, b) => often(b) - often(a));
    if (wet.length) return wet[0];
    return own ?? around.reduce((most, scene) => (often(scene) > often(most) ? scene : most), around[0] ?? 'meadow');
}

/** view: under(lat, lon) says what lies there, see src/map/view/ */
export function sceneAt(view, lat, lon) {
    const frame = createFrame({ lat, lon }), around = Array.from({ length: ROUND }, (_, i) => (i / ROUND) * 2 * Math.PI).map((turn) => frame.toPlace(NEAR_M * Math.cos(turn), NEAR_M * Math.sin(turn)));
    return sceneOf(view.under(lat, lon), around.map((spot) => view.under(spot.lat, spot.lon)));
}
