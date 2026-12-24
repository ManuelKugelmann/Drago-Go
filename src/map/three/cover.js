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
/** How high the crowns of a wood stand, a little higher here and lower there in groves so wide, and the roofs of a town with the gardens between them. Metres. */
const WOOD_M = [15, 21], GROVE_M = 210, TOWN_M = 6;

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

/** cover: coverAround(); east, north: metres from its middle. -> [woods, houses] at a place, 0 or 255 each */
export function coverAt(cover, east, north) {
    const level = Math.max(Math.abs(east), Math.abs(north)) < REACHES_M[1] * 0.95 ? 1 : 0, reach = REACHES_M[level], i = Math.floor(((east + reach) / (2 * reach)) * COVER_SIDE), j = Math.floor(((north + reach) / (2 * reach)) * COVER_SIDE);
    if (i < 0 || j < 0 || i >= COVER_SIDE || j >= COVER_SIDE) return [0, 0];
    const at = (j * COVER_SIDE + i) * PARTS + level * 2;
    return [cover[at], cover[at + 1]];
}

/** How high the groves are at a place, 0 to 1: soft waves over the land, always the same there. */
const grove = (x, y) => 0.5 + 0.25 * (Math.sin(x / GROVE_M + 1.7 * Math.sin((y / GROVE_M) * 0.61)) + Math.sin((y / GROVE_M) * 1.13 - (x / GROVE_M) * 0.4));
const soft = (share) => share * share * (3 - 2 * share);
/** Where it is asked around a place, as shares of the distance: so the rim of a wood is a soft one, however the net lies over it. */
const AROUND = [-0.5, 0, 0.5];

/** cover: coverAround(); east, north: metres from its middle; wide: how far apart one asks. -> how high what grows or stands there is, metres */
export function crownAt(cover, x, y, east, north, wide) {
    const level = Math.max(Math.abs(east), Math.abs(north)) < REACHES_M[1] * 0.95 ? 1 : 0, reach = REACHES_M[level], step = (2 * reach) / COVER_SIDE, off = Math.max(step, wide);
    let woods = 0, homes = 0;
    for (const a of AROUND) {
        for (const b of AROUND) {
            const i = Math.floor((east + a * off + reach) / step), j = Math.floor((north + b * off + reach) / step);
            if (i < 0 || j < 0 || i >= COVER_SIDE || j >= COVER_SIDE) continue;
            const at = (j * COVER_SIDE + i) * PARTS + level * 2;
            woods += cover[at];
            homes += cover[at + 1];
        }
    }
    const all = 255 * AROUND.length ** 2;
    return Math.max(soft(woods / all) * (WOOD_M[0] + (WOOD_M[1] - WOOD_M[0]) * grove(x + east, y + north)), soft(homes / all) * TOWN_M);
}
