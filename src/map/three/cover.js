// What covers the country behind the built land of the 3D map: where woods and houses are, as a picture of numbers that comes from a coarse piece of the map. The
// woods and the roofs are heights on the country (country.js), and colours (view/solid/materials.js). Pure.

/** The level of the coarse map: a piece is some 26 km wide. */
export const FAR_ZOOM = 10;
/** So far away woods and houses are known, and pieces are fetched. */
export const FAR_M = 9000;
/** The picture: so many points on each side, and it is two in one: so far they reach from the child to every side, the near one is the finer. Four numbers a point: woods and houses far, woods and houses near. */
export const COVER_SIDE = 384, REACHES_M = [FAR_M, 2300], PARTS = 4;
/** A village whose houses the coarse map does not know is this wide, metres. */
const VILLAGE_M = 260;
/** How high the crowns of a wood stand, and a town: roofs, and between them gardens. Metres. */
const WOOD_M = [15, 25], ROOF_M = [7, 13], GARDEN_M = 2, ROOFS = 0.6;

/** The areas of a piece of the map as lists of edges: { low, high (from south to north), edges: [[x0, y0, x1, y1]] }. */
const edgesOf = (areas) => areas.flatMap((one) => one.parts).map((rings) => {
    const edges = rings.flatMap((ring) => ring.map(([x, y], i) => [x, y, ...ring[(i + 1) % ring.length]])), ys = edges.map((edge) => edge[1]);
    return { low: ys.reduce((a, b) => Math.min(a, b), Infinity), high: ys.reduce((a, b) => Math.max(a, b), -Infinity), edges };
});

/** Where a line from west to east at y runs inside the shapes: [[from, to]]. */
function insides(shapes, y) {
    const runs = [];
    for (const { low, high, edges } of shapes) {
        if (y < low || y > high) continue;
        const at = [];
        for (const [x0, y0, x1, y1] of edges) if ((y0 > y) !== (y1 > y)) at.push(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0));
        at.sort((a, b) => a - b);
        for (let i = 0; i + 1 < at.length; i += 2) runs.push([at[i], at[i + 1]]);
    }
    return runs;
}

/** things: of one coarse piece (tiles/decode.js). -> what coverAround needs of it */
export function coverPiece(things) {
    const of = (layer, name) => things.filter((one) => one.layer === layer && one.class === name && one.kind === 'area');
    return {
        woods: edgesOf(of('landcover', 'wood')),
        homes: edgesOf(of('landuse', 'residential')),
        places: things.filter((one) => one.layer === 'place' && ['town', 'village'].includes(one.class)).flatMap((one) => one.parts)
    };
}

/** pieces: coverPiece()s. x, y: the child. -> what covers the land around it, 0 or 255; the southern row first */
export function coverAround(pieces, x, y) {
    const data = new Uint8Array(COVER_SIDE ** 2 * PARTS), places = pieces.flatMap((one) => one.places);
    REACHES_M.forEach((reach, level) => {
        const step = (2 * reach) / COVER_SIDE, column = (at) => Math.round((at - x + reach) / step);
        const lay = (row, from, to, part) => { for (let i = Math.max(0, column(from)); i < Math.min(COVER_SIDE, column(to)); i++) data[(row * COVER_SIDE + i) * PARTS + level * 2 + part] = 255; };
        for (let row = 0; row < COVER_SIDE; row++) {
            const at = y - reach + (row + 0.5) * step;
            for (const { woods, homes } of pieces) {
                for (const [from, to] of insides(woods, at)) lay(row, from, to, 0);
                for (const [from, to] of insides(homes, at)) lay(row, from, to, 1);
            }
            for (const [px, py] of places) if (Math.abs(py - at) < VILLAGE_M) { const wide = Math.sqrt(VILLAGE_M ** 2 - (py - at) ** 2); lay(row, px - wide, px + wide, 1); }
        }
    });
    return data;
}

/** A number between 0 and 1 that is always the same for the same place. */
const chance = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); };
const between = ([low, high], share) => low + (high - low) * share;

/** cover: coverAround(); east, north: metres from its middle; wide: how far apart one asks. -> how high what grows or stands there is, metres, no two crowns alike */
export function crownAt(cover, x, y, east, north, wide) {
    const level = Math.max(Math.abs(east), Math.abs(north)) < REACHES_M[1] * 0.95 ? 1 : 0, reach = REACHES_M[level], step = (2 * reach) / COVER_SIDE;
    const i = Math.floor((east + reach) / step), j = Math.floor((north + reach) / step);
    if (i < 0 || j < 0 || i >= COVER_SIDE || j >= COVER_SIDE) return 0;
    const at = (j * COVER_SIDE + i) * PARTS + level * 2, own = chance(Math.floor((x + east) / wide), Math.floor((y + north) / wide));
    if (cover[at]) return between(WOOD_M, own);
    return cover[at + 1] ? (own < ROOFS ? between(ROOF_M, own / ROOFS) : GARDEN_M) : 0;
}
