// Which painted place stands behind a dragon that is met on the map: one like the surroundings there. Lava, ice caves and deserts are
// not among them, those belong to the caverns; only in the hollow world ice, sand and the ground of a mountain of fire are lands of their own. Pure – gets the map features under a point (OpenMapTiles schema: layer + class), topmost first.
import { VAULT } from '../data/vault.js';
import { aboveRock, categoryFromTerrain } from '../map/terrain.js';
import { createFrame } from '../map/tiles/frame.js';

const OPEN = { grass: 'meadow', farmland: 'field' };
const LIKE = { forest: 'forest', water: 'water', mountain: 'mountain', ice: 'mountain' }; // a glacier lies in the mountains; sand is a pit or a playground here
const LIKE_BELOW = { ...LIKE, ice: 'ice', desert: 'desert', fire: 'fire' };
const BELOW = 'hollow-'; // before the scene of a meeting in the hollow world, where its painting shows a sky
/** Land in a town that is a lawn, not houses. */
const LAWNS = new Set(['pitch', 'track', 'playground', 'zoo', 'theme_park']);
const RUNNING = new Set(['river', 'stream', 'canal', 'ditch', 'drain']); // classes of the layer water; the layer waterway runs always
const WET = ['river', 'water'];
const NEAR_M = 25, ROUND = 8; // so far around the dragon, at so many spots
const MEADOWS = ['meadow', 'meadow-valley', 'meadow-trees', 'meadow-peaks'], PATCH = [0.003, 0.0045]; // degrees to the north and to the east, some 300 m

/** Which of the meadows lies there: told by the spot alone, so a dragon that is met again stands in the same one, and nothing of it is kept. Beside each patch of land lies another one. */
export function meadowAt(lat, lon) {
    const [north, east] = [lat, lon].map((degrees, i) => Math.floor(degrees / PATCH[i])), many = MEADOWS.length;
    return MEADOWS[(((north + 2 * east) % many) + many) % many];
}

/** Water that stands (a lake, a pond) or water that runs: the lake under its waterfall, or the bank of a river. A stream that ends in a lake is a lake there; a moor is as low and green as a bank. */
function waterOf(pile) {
    return pile.some((feature) => feature.layer === 'water' && !RUNNING.has(feature.class)) ? 'water' : 'river';
}

/**
 * -> scene id from the map, or null when the map says nothing useful there (a road, nothing loaded).
 * A house wins, then wood, park, water and rock anywhere in the pile (they lie under their own grass), then what lies on top of the open land: grass, a field or a lawn, then built-up land.
 * below: in the hollow world.
 */
export function sceneFromTerrain(features, below = false) {
    const pile = Array.isArray(features) ? features : [];
    if (pile.some((feature) => feature.layer === 'building')) return 'town';
    const wild = (below ? LIKE_BELOW : LIKE)[categoryFromTerrain(pile)];
    if (wild) return wild === 'water' ? waterOf(pile) : wild;
    const land = pile.find((feature) => feature.layer === 'landcover' && OPEN[feature.class]), used = pile.filter((feature) => feature.layer === 'landuse');
    if (land || !used.length) return land ? OPEN[land.class] : null;
    return used.some((feature) => LAWNS.has(feature.class)) ? 'meadow' : 'town';
}

/** here: what lies under the dragon; near: what lies at a few spots around it. On open land the water close by is what a child sees, and a town is only there where a house is near. */
export function sceneOf(here, near = [], below = false) {
    const houses = [here, ...near].some((pile) => pile?.some((feature) => feature.layer === 'building')), read = (pile) => { const scene = sceneFromTerrain(pile, below); return scene === 'town' && !houses ? 'meadow' : scene; };
    const own = read(here), around = near.map(read).filter(Boolean);
    if (own && !Object.values(OPEN).includes(own)) return own;
    const often = (scene) => around.filter((one) => one === scene).length, wet = WET.filter(often).sort((a, b) => often(b) - often(a));
    if (wet.length) return wet[0];
    return own ?? around.reduce((most, scene) => (often(scene) > often(most) ? scene : most), around[0] ?? 'meadow');
}

/** The same place in the hollow world: under its vault where the painting shows a sky. */
export const inHollow = (scene) => (VAULT[scene] ? BELOW + scene : scene);

/** view: under(lat, lon) says what lies there, see src/map/view/. below: in the hollow world. -> for startEncounter; placeOf() reads it */
export function sceneAt(view, lat, lon, below = false) {
    const frame = createFrame({ lat, lon }), around = Array.from({ length: ROUND }, (_, i) => (i / ROUND) * 2 * Math.PI).map((turn) => frame.toPlace(NEAR_M * Math.cos(turn), NEAR_M * Math.sin(turn)));
    const under = (spot) => { const pile = view.under(spot.lat, spot.lon); return below ? aboveRock(pile) : pile; };
    const like = sceneOf(under({ lat, lon }), around.map(under), below), scene = like === 'meadow' ? meadowAt(lat, lon) : like;
    return below ? inHollow(scene) : scene;
}

/** What sceneAt says -> { id: of data/scenes.js, vaulted: the vault of the hollow world stands over it } */
export const placeOf = (scene) => (scene?.startsWith(BELOW) ? { id: scene.slice(BELOW.length), vaulted: true } : { id: scene, vaulted: false });
