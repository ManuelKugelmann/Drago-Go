// The ground of one map piece as one mesh: land use, meadows, woods, water, shores and ways, laid over each other in
// the order they are poured. It is drawn without depth, so what is poured later lies on top. Pure.
import { WORLD_COLORS } from '../../data/palette.js';
import { addArea } from './area.js';
import { createBuilder } from './builder.js';
import { STREAM_M, WAY_M } from './scale.js';
import { addWay } from './way.js';

/** Which brush strokes lie on an area: the channel of the brush picture (view/solid/pictures.js). */
export const STROKES = { land: 0, grass: 1, water: 2, plain: 3 };

const rgb = (hex) => [parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255];
const darker = (color, by) => color.map((c) => c * (1 - by));
const COLORS = Object.fromEntries(Object.entries(WORLD_COLORS).map(([name, hex]) => [name, rgb(hex)]));
export const LAND = COLORS.land;

const COVER = {
    wood: [COLORS.wood, STROKES.grass], grass: [COLORS.grass, STROKES.grass], farmland: [COLORS.land, STROKES.land],
    sand: [COLORS.sand, STROKES.land], ice: [COLORS.ice, STROKES.plain], wetland: [COLORS.wetland, STROKES.grass], rock: [COLORS.rail, STROKES.land]
};
/** Small ways first, so the large ones run over them. */
const WAY_ORDER = ['path', 'track', 'pier', 'service', 'minor', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway'];
const EARTHY = new Set(['path', 'track', 'pier']);

/**
 * things: of one map piece (tiles/decode.js). -> { positions, colors, strokes, indices }
 * The piece reaches a little over its edge into its neighbours; the material cuts it off there (view/solid/materials.js), and with
 * it the straight lines where shores and woods were cut.
 */
export function groundOf(things) {
    const builder = createBuilder({ colors: true });
    const strokes = []; // [up to which vertex, stroke]
    const pour = (stroke, add) => { add(); strokes.push([builder.count, stroke]); };
    const of = (layer, kind) => things.filter((thing) => thing.layer === layer && thing.kind === kind);
    const areas = (list, look) => {
        for (const thing of list) {
            const [color, stroke] = look(thing);
            pour(stroke, () => { for (const rings of thing.parts) addArea(builder, rings, { color }); });
        }
    };
    const edges = (list, color, width) => pour(STROKES.plain, () => {
        for (const thing of list) for (const rings of thing.parts) for (const ring of rings) if (ring.length > 2) addWay(builder, [...ring, ring[0]], width, { color });
    });

    areas(of('landuse', 'area'), (one) => (one.class === 'pitch' || one.class === 'track' ? [COLORS.pitch, STROKES.grass] : one.class === 'playground' ? [COLORS.sand, STROKES.land] : [COLORS.settled, STROKES.grass]));
    areas(of('park', 'area'), () => [COLORS.grass, STROKES.grass]);
    const cover = of('landcover', 'area');
    areas(cover.filter((one) => one.class !== 'wood'), (one) => COVER[one.class] ?? COVER.grass);
    const woods = cover.filter((one) => one.class === 'wood');
    areas(woods, () => COVER.wood);
    edges(woods, darker(COLORS.wood, 0.2), 1.6);

    const lakes = of('water', 'area');
    const streams = of('waterway', 'line').filter((one) => one.props.brunnel !== 'tunnel');
    const flow = (extra, color, stroke) => pour(stroke, () => { for (const one of streams) for (const line of one.parts) addWay(builder, line, (STREAM_M[one.class] ?? 2) + extra, { color }); });
    flow(1.8, darker(COLORS.water, 0.35), STROKES.plain);
    edges(lakes, darker(COLORS.water, 0.35), 2.6);
    areas(lakes, () => [COLORS.water, STROKES.water]);
    flow(0, COLORS.water, STROKES.water);

    areas(of('transportation', 'area').filter((one) => one.class !== 'bridge'), () => [COLORS.road, STROKES.land]);
    const ways = of('transportation', 'line').filter((one) => one.props.brunnel !== 'tunnel' && WAY_M[one.class]);
    const rails = ways.filter((one) => one.class === 'rail' || one.class === 'transit');
    const roads = ways.filter((one) => WAY_ORDER.includes(one.class)).sort((a, b) => WAY_ORDER.indexOf(a.class) - WAY_ORDER.indexOf(b.class));
    // first the edges of all of them, then all their middles: so crossings stay open
    pour(STROKES.plain, () => { for (const one of roads) for (const line of one.parts) addWay(builder, line, WAY_M[one.class] + (EARTHY.has(one.class) ? 0.8 : 1.6), { color: EARTHY.has(one.class) ? darker(COLORS.path, 0.22) : COLORS.roadEdge }); });
    pour(STROKES.land, () => { for (const one of roads) for (const line of one.parts) addWay(builder, line, WAY_M[one.class], { color: EARTHY.has(one.class) ? COLORS.path : COLORS.road }); });
    pour(STROKES.plain, () => {
        for (const one of rails) for (const line of one.parts) addWay(builder, line, WAY_M.rail, { color: COLORS.rail });
        for (const one of rails) for (const line of one.parts) addWay(builder, line, 1, { color: darker(COLORS.rail, 0.35) });
    });

    const { positions, colors, indices } = builder.mesh();
    const strokeOf = new Uint8Array(positions.length / 3);
    let from = 0;
    for (const [to, stroke] of strokes) { strokeOf.fill(stroke, from, to); from = to; }
    return { positions, colors, strokes: strokeOf, indices };
}
