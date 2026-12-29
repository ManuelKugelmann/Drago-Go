// Dragons only wait where a child may go: on ways, in woods, parks and open land – never in a garden, a yard or
// on a house, and never among graves. Pure. Map features come in the OpenMapTiles schema (layer + class), topmost first.

/** Land that belongs to somebody's house, firm or institution. */
const PRIVATE_LANDUSE = new Set(['residential', 'commercial', 'industrial', 'retail', 'garages', 'military', 'railway', 'quarry', 'school', 'kindergarten', 'college', 'university', 'hospital']);

/** Ways a child walks on; big roads and rails are left out. */
export const WALKABLE_WAYS = new Set(['path', 'track', 'minor', 'service']);

/** Whether a dragon standing on these features would stand on private ground. A way through it is public. */
export function isPrivateGround(features) {
    const pile = Array.isArray(features) ? features : [];
    if (pile.some((f) => f.layer === 'building' || (f.layer === 'landuse' && f.class === 'cemetery'))) return true;
    if (pile.some((f) => f.layer === 'transportation' && WALKABLE_WAYS.has(f.class))) return false;
    if (pile.some((f) => f.layer === 'park')) return false;
    return pile.some((f) => f.layer === 'landuse' && PRIVATE_LANDUSE.has(f.class));
}

/** Water, unless a way leads over it. */
export const isWet = (under) => under.find((one) => one.layer === 'water' || one.layer === 'transportation')?.layer === 'water';
