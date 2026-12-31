// The ground of one map piece as one mesh: land use, meadows, woods, water, shores and ways, laid over each other in
// the order they are poured. It is drawn without depth, so what is poured later lies on top. Pure.
import { MAP_COLORS } from '../../data/palette.js';
import { cleanRing } from '../skeletonRoof.js';
import { nearestOn } from '../tiles/ask.js';
import { addArea } from './area.js';
import { addRound, curved, junctionsOf } from './bends.js';
import { STRIPS, addBorder, shoresOf } from './borders.js';
import { createBuilder } from './builder.js';
import { forksOf } from './forks.js';
import { signedArea, widened, wound } from './rings.js';
import { STREAM_M, WAY_M } from './scale.js';
import { REPEAT_M, SURFACE } from './surfaces.js';
import { addWay } from './way.js';

const rgb = (hex) => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255];
const darker = (color, by) => color.map((c) => c * (1 - by));
const COLORS = Object.fromEntries(Object.entries(MAP_COLORS).map(([name, hex]) => [name, rgb(hex)]));
/** Land of which the map says nothing: rough grass, no desert. */
export const LAND = rgb('#a2b457');
/** Ploughed land. The material parts it into fields, each a little different. */
const FIELD = rgb('#a87d4c');
/** Warmer than on a beach, or it turns green in the shade. */
const SAND = rgb('#f5c98c');
/** Dark ground out of a mountain of fire. */
const EMBER = rgb('#8b7571');

const COVER = {
    wood: [COLORS.wood, SURFACE.wood], grass: [COLORS.grass, SURFACE.grass], farmland: [FIELD, SURFACE.field],
    sand: [SAND, SURFACE.earth], ice: [COLORS.ice, SURFACE.plain], wetland: [COLORS.wetland, SURFACE.grass], rock: [COLORS.rail, SURFACE.gravel],
    ember: [EMBER, SURFACE.gravel] // only in the hollow world
};
/** Small ways first, so the large ones run over them. */
const WAY_ORDER = ['path', 'track', 'pier', 'service', 'minor', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway'];
const EARTHY = new Set(['path', 'track', 'pier']);

/** What lies around a house, so it does not stand in the meadow like a toy: a strip so wide of one of these. Sheds and what stands on another part have none. */
const STRIP_M = 1.3, STRIP_FROM_M2 = 25;
const AROUND = [[COLORS.road, SURFACE.paving], [COLORS.path, SURFACE.gravel], [darker(COLORS.grass, 0.16), SURFACE.grass], [darker(COLORS.path, 0.12), SURFACE.earth]];

/** How wide the painted strips are where one ground meets another (borders.js), in metres. */
const BORDER = { path: 1.5, road: 2.4, wood: 3.4, field: 2.6, shore: 3.4, river: 3, brook: 1.7, foam: 2.2, lawn: 1.9 };
/** Along the shore the ground shines through the water, so far out. */
const SHALLOW_M = 3.8, SHALLOW = COLORS.water.map((part, i) => part * 0.68 + COLORS.sand[i] * 0.32);

/** What along says of a river: RUNS + the east part of its direction, and the north part. */
export const RUNS = -3;
/** The metres along a way begin with this one: its round end lies before its beginning, and there are no numbers below 0. */
export const BEGINS_M = 16;
/** So far from its line a river may still reach. */
const RIVER_M = 300;

/** The direction of the longest edge of a field. Where the map was cut into pieces its edge runs straight to the north or the east: that one only when there is no other. */
function longestEdge(ring) {
    let best = [1, 0], longest = 0;
    ring.forEach(([x, y], i) => {
        const [nx, ny] = ring[(i + 1) % ring.length], dx = nx - x, dy = ny - y, long = Math.hypot(dx, dy) * (Math.abs(dx) < 0.05 || Math.abs(dy) < 0.05 ? 0.01 : 1);
        if (long > longest) { longest = long; best = [dx / Math.hypot(dx, dy), dy / Math.hypot(dx, dy)]; }
    });
    return best;
}

/** The direction of the current at a point, or null. The lines of the map run downstream. */
function currentAt(x, y, streams) {
    let run = null, least = RIVER_M;
    for (const { parts, box } of streams) {
        if (box && (x < box[0] - RIVER_M || x > box[2] + RIVER_M || y < box[1] - RIVER_M || y > box[3] + RIVER_M)) continue;
        for (const line of parts) {
            if (line.length < 2) continue;
            const [px, py, dx, dy] = nearestOn(x, y, line), away = Math.hypot(px - x, py - y), long = Math.hypot(dx, dy);
            if (away < least && long) { least = away; run = [dx / long, dy / long]; }
        }
    }
    return run;
}

/**
 * things: of one map piece (tiles/decode.js). -> { positions, colors, surfaces, along, indices }; along: for every corner of a way the metres
 * along it and across it, so paving follows the street and water flows; of a painted strip what borders.js tells; for the corners of a river RUNS plus the direction of its current,
 * for those of a field RUNS plus the direction of its longest edge;
 * -1 for everything else.
 * The piece reaches a little over its edge into its neighbours; it is cut off there (squares.js), and with it the straight lines where shores and woods were cut.
 */
export function groundOf(things) {
    const builder = createBuilder({ colors: true, surfaces: true });
    const pour = (surface, add) => { builder.paint(surface); add(); };
    const ribbons = []; // [first corner, the one after its last, width]
    const ribbon = (line, width, look) => { const from = builder.count; addWay(builder, line, width, look); ribbons.push([from, builder.count, width]); };
    const strips = []; // [first corner, along]
    const border = (line, look) => pour(SURFACE.border, () => { const from = builder.count; strips.push([from, addBorder(builder, line, look)]); });
    // the outlines of an area, what lies inside is always to the left
    const outlines = (thing) => thing.parts.flatMap((rings) => rings.map((ring, hole) => wound(cleanRing(ring), hole === 0)).filter((ring) => ring.length > 2).map((ring) => [...ring, ring[0]]));
    const of = (layer, kind) => things.filter((thing) => thing.layer === layer && thing.kind === kind);
    const areas = (list, look) => {
        for (const thing of list) {
            const [color, surface] = look(thing);
            pour(surface, () => { for (const rings of thing.parts) addArea(builder, rings, { color }); });
        }
    };
    const edges = (list, color, width) => pour(SURFACE.plain, () => {
        for (const thing of list) for (const rings of thing.parts) for (const ring of rings) if (ring.length > 2) addWay(builder, [...ring, ring[0]], width, { color });
    });

    areas(of('landuse', 'area'), (one) => (one.class === 'pitch' || one.class === 'track' ? [COLORS.pitch, SURFACE.grass] : one.class === 'playground' ? [COLORS.sand, SURFACE.earth] : [COLORS.settled, SURFACE.grass]));
    areas(of('park', 'area'), () => [COLORS.grass, SURFACE.grass]);
    const cover = of('landcover', 'area');
    // [first corner, the one after its last, direction]
    const furrows = [];
    for (const { class: kind, parts } of cover) {
        if (kind === 'wood') continue;
        const [color, surface] = COVER[kind] ?? COVER.grass;
        for (const rings of parts) {
            const from = builder.count;
            pour(surface, () => addArea(builder, rings, { color }));
            if (kind === 'farmland') furrows.push([from, builder.count, longestEdge(rings[0])]);
        }
    }
    const woods = cover.filter((one) => one.class === 'wood');
    // a strip of grass between the fields
    for (const one of cover) if (one.class === 'farmland') for (const ring of outlines(one)) border(ring, { off: 0, wide: BORDER.field, own: 1, strip: STRIPS.grass, color: COLORS.grass });
    // the half of the leaves that lies in the wood is covered by it, and by the next wood where two of them touch
    for (const one of woods) for (const ring of outlines(one)) border(ring, { off: 0, wide: BORDER.wood, own: -1, strip: STRIPS.leaves, color: COLORS.wood });
    areas(woods, () => COVER.wood);

    const lakes = of('water', 'area');
    const streams = of('waterway', 'line').filter((one) => one.props.brunnel !== 'tunnel');
    const flow = (extra, color, surface) => pour(surface, () => { for (const one of streams) { const width = STREAM_M[one.class] ?? 2; for (const line of one.parts) ribbon(curved(line, width), width + extra, { color }); } });
    flow(0.8, darker(COLORS.water, 0.35), SURFACE.plain);
    edges(lakes, darker(COLORS.water, 0.35), 1.2);
    flow(0, COLORS.water, SURFACE.water);
    const bank = (line, off, wide) => border(line, { off, wide, own: Math.sign(off) || 1, strip: STRIPS.bank, color: COLORS.grass });
    for (const one of streams) {
        const width = STREAM_M[one.class] ?? 2, wide = width > 6 ? BORDER.river : BORDER.brook;
        for (const line of one.parts) for (const side of [1, -1]) bank(curved(line, width), (side * width) / 2, wide);
    }
    const isRiver = (one) => one.class === 'river', water = () => [COLORS.water, SURFACE.water];
    const shores = shoresOf(lakes, streams), shallow = (list) => pour(SURFACE.water, () => { for (const { line } of list) addBorder(builder, line, { off: -SHALLOW_M / 2, wide: SHALLOW_M, own: 1, strip: 0, color: SHALLOW }); });
    areas(lakes.filter((one) => !isRiver(one)), water);
    shallow(shores.filter((one) => !one.river));
    const river = [builder.count];
    areas(lakes.filter(isRiver), water);
    shallow(shores.filter((one) => one.river));
    river.push(builder.count);
    for (const { line } of shores) {
        border(line, { off: -SHALLOW_M, wide: BORDER.foam, own: 1, strip: STRIPS.foam, color: COLORS.water });
        bank(line, 0, BORDER.shore);
    }

    for (const { props, parts } of of('building', 'area')) {
        if (props.hide_3d || props.render_min_height || props.thing) continue;
        for (const [ring] of parts) {
            const outline = wound(cleanRing(ring), true), size = Math.abs(signedArea(outline));
            if (outline.length < 3 || size < STRIP_FROM_M2) continue;
            const [color, surface] = AROUND[Math.floor(size) % AROUND.length];
            pour(surface, () => addArea(builder, [widened(outline, STRIP_M)], { color }));
        }
    }

    const squares = of('transportation', 'area').filter((one) => one.class !== 'bridge');
    areas(squares, () => [COLORS.road, SURFACE.paving]);
    const ways = of('transportation', 'line').filter((one) => one.props.brunnel !== 'tunnel' && WAY_M[one.class]);
    const bent = (one) => one.parts.map((line) => curved(line, WAY_M[one.class] * 0.9));
    const rails = ways.filter((one) => one.class === 'rail' || one.class === 'transit');
    const roads = ways.filter((one) => WAY_ORDER.includes(one.class)).sort((a, b) => WAY_ORDER.indexOf(a.class) - WAY_ORDER.indexOf(b.class));
    // grass hangs over the rim of a square
    for (const { line } of shoresOf(squares, roads, WAY_M)) border(line, { off: 0, wide: BORDER.lawn, own: 1, strip: STRIPS.grass, color: COLORS.grass });
    // first the edges of all of them, then all their middles: so crossings stay open; where a trail parts from another way the corner is worn
    const forks = forksOf(roads.filter((one) => one.props.brunnel !== 'bridge').flatMap((one) => one.parts.map((line) => ({ line, width: WAY_M[one.class], trail: EARTHY.has(one.class) }))));
    for (const one of roads) {
        // a bridge (bridges.js) has walls
        if (one.props.brunnel === 'bridge') continue;
        const look = EARTHY.has(one.class) ? { wide: BORDER.path, strip: STRIPS.crumbs, color: COLORS.path } : { wide: BORDER.road, strip: STRIPS.cobbles, color: COLORS.road };
        for (const line of bent(one)) for (const side of [1, -1]) border(line, { ...look, off: (side * WAY_M[one.class]) / 2, own: -side });
    }
    for (const { edge } of forks) border(edge, { wide: BORDER.path, strip: STRIPS.crumbs, color: COLORS.path, off: 0, own: -1 });
    pour(SURFACE.gravel, () => {
        for (const { middle, edge } of forks) { const [first, ...rest] = [middle, ...edge].map(([x, y]) => builder.vertex(x, y, 0, 0, 0, ...COLORS.path)); rest.slice(1).forEach((spot, i) => builder.triangle(first, rest[i], spot)); }
    });
    for (const one of roads) {
        const [color, surface] = EARTHY.has(one.class) ? [COLORS.path, one.class === 'track' ? SURFACE.earth : SURFACE.gravel] : [COLORS.road, SURFACE.paving];
        pour(surface, () => { for (const line of bent(one)) ribbon(line, WAY_M[one.class], { color }); });
    }
    const rounds = [builder.count], stones = [];
    pour(SURFACE.paving, () => {
        for (const one of junctionsOf(roads.filter((road) => !EARTHY.has(road.class)).flatMap((road) => road.parts.map((line) => ({ line, width: WAY_M[road.class] }))))) stones.push(...addRound(builder, one, one.width * 0.62, REPEAT_M[SURFACE.paving], COLORS.road));
    });
    pour(SURFACE.gravel, () => {
        for (const one of rails) for (const line of one.parts) addWay(builder, line, WAY_M.rail, { color: COLORS.rail });
        for (const one of rails) for (const line of one.parts) addWay(builder, line, 1, { color: darker(COLORS.rail, 0.35) });
    });

    const { positions, uvs, colors, surfaces, indices } = builder.mesh(), along = new Float32Array(uvs.length).fill(-1);
    for (const [from, to, width] of ribbons) for (let i = from; i < to; i++) { along[i * 2] = uvs[i * 2] + BEGINS_M; along[i * 2 + 1] = uvs[i * 2 + 1] * width; }
    along.set(stones, rounds[0] * 2);
    for (const [from, told] of strips) along.set(told, from * 2);
    for (const [from, to, [dx, dy]] of furrows) for (let i = from; i < to; i++) { along[i * 2] = RUNS + dx; along[i * 2 + 1] = dy; }
    for (let i = river[0]; i < river[1]; i++) {
        const run = currentAt(positions[i * 3], positions[i * 3 + 1], streams);
        if (run) { along[i * 2] = RUNS + run[0]; along[i * 2 + 1] = run[1]; }
    }
    return { positions, colors, surfaces, along, indices };
}
