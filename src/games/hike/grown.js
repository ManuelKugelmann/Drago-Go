// What stands on the land of the hiking map: signs and numbers with room round them, woods, fields and houses. Pure; chance is handed in.
import { between, gap } from './land.js';

const SEAT = 0.43, SIGN = 0.23, LEAST = 0.07; // units from a crossing to the middle of its sign; half as wide is a sign; so much room it has at least
const TAG = { letter: 0.56, room: 0.6, high: 1.3 }; // a number at a way takes so much of the size of its writing: for every letter, round it, and in height
const ALONG = [0.5, 0.44, 0.56, 0.38, 0.62, 0.32, 0.68];
const far = (points, spot) => points.reduce((least, point) => Math.min(least, gap(point, spot)), Infinity);
/** How far a point is from the box of a number. */
const offTag = (tag, { x, y }) => Math.sqrt(Math.max(0, Math.abs(x - tag.x) - tag.wide / 2) ** 2 + Math.max(0, Math.abs(y - tag.y) - tag.high / 2) ** 2);

/** Where the number of every way lies: on the way, clear of the others, the brook and the crossings. text(way): what is printed there, size: of the writing, units. -> [{ x, y, wide, high, way, text }], or null where there is no room */
export function tagsOf({ nodes, ways, brook, bridges }, text, size) {
    const tags = [], all = [...nodes.values()];
    for (const way of ways) {
        const words = text(way), wide = (words.length * TAG.letter + TAG.room) * size, high = TAG.high * size, free = ALONG.map((t) => ({ ...way.points[Math.round(t * (way.points.length - 1))], wide, high })).find((spot) => tags.every((tag) => Math.abs(tag.x - spot.x) > (tag.wide + wide) / 2 || Math.abs(tag.y - spot.y) > high)
            && all.every((node) => offTag(spot, node) > 0.12) && bridges.every((bridge) => offTag(spot, bridge) > 0.07) && (!brook || far(brook, spot) > 0.1)
            && ways.every((other) => other === way || other.points.every((point) => offTag(spot, point) > 0.02)));
        if (!free) return null;
        tags.push({ ...free, way, text: words });
    }
    return tags;
}

/** Where beside a crossing its sign has the most room, off ways, water, numbers, rose and the signs there already (taken: [{ x, y }]). -> { x, y, room: units to the nearest of them, less than nothing where it covers one } */
function besides({ wide, high, nodes, ways, lake, brook, rose }, id, tags, taken) {
    const node = nodes.get(id), others = [...nodes.values()].filter((other) => other !== node), room = (spot) => Math.min(0.4, spot.x - SIGN, wide - SIGN - spot.x, spot.y - SIGN, high - SIGN - spot.y, gap(rose, spot) - 0.62,
        ...ways.map(({ points }) => far(points, spot) - 0.06), ...(lake ? [gap(lake, spot) - lake.wide - 0.1] : []), ...(brook ? [far(brook, spot) - 0.12] : []), ...tags.map((tag) => offTag(tag, spot) - SIGN * 0.8), ...taken.map((other) => gap(other, spot) - 2 * SIGN), ...others.map((other) => gap(other, spot) - SEAT - 0.05));
    return Array.from({ length: 16 }, (_, i) => ({ x: node.x + Math.sin((i * Math.PI) / 8) * SEAT, y: node.y - Math.cos((i * Math.PI) / 8) * SEAT })).map((spot) => ({ ...spot, room: room(spot) })).reduce((one, other) => (other.room > one.room + 0.01 ? other : one));
}
/** The places of the signs of these crossings. -> Map(crossing -> { x, y }), or null where one of them has none */
export function seats(land, ids, tags = []) {
    const placed = new Map();
    for (const id of ids) { const spot = besides(land, id, tags, [...placed.values()]); if (spot.room < LEAST) return null; placed.set(id, spot); }
    return placed;
}

/** Soft patches all over the map: 0 .. 1, by places. */
function patches(random, { wide, high }, size) {
    const columns = Math.ceil(wide / size) + 2, rows = Math.ceil(high / size) + 2, at = Array.from({ length: columns * rows }, () => random()), ease = (t) => t * t * (3 - 2 * t);
    return ({ x, y }) => { const u = Math.max(0, x / size), v = Math.max(0, y / size), i = Math.min(columns - 2, Math.floor(u)), j = Math.min(rows - 2, Math.floor(v)), s = ease(u - i), t = ease(v - j), of = (a, b) => at[(j + b) * columns + i + a]; return (of(0, 0) * (1 - s) + of(1, 0) * s) * (1 - t) + (of(0, 1) * (1 - s) + of(1, 1) * s) * t; };
}

const HOUSES = 8, FIELDS = 5, TREES = 260;
/** signs, tags: what has to stay free. village: the crossing most houses stand round. -> { woods: [{ x, y, kind: 'fir' or 'leafy', n, size }] the ones behind first, fields: [{ x, y, wide, high, turn, kind }], houses: [{ x, y, size, tone }] } */
export function grown(random, land, signs, tags, village) {
    const { wide, high, nodes, ways, lake, brook, rose, level } = land, crossings = [...nodes.values()], forest = patches(random, land, 0.95);
    const clear = (spot, { way, node, sign, tag = 0.1, water }) => spot.x > 0.06 && spot.y > 0.1 && spot.x < wide - 0.06 && spot.y < high - 0.03 && gap(rose, spot) > 0.52 && crossings.every((one) => gap(one, spot) > node) && signs.every((one) => gap(one, spot) > sign)
        && tags.every((one) => offTag(one, spot) > tag) && ways.every(({ points }) => far(points, spot) > way) && (!lake || gap(lake, spot) > lake.wide + water) && (!brook || far(brook, spot) > water);
    const houses = [], centre = nodes.get(village);
    for (let t = 0; t < 260 && houses.length < HOUSES; t++) {
        const way = ways[Math.floor(random() * ways.length)], point = way.points[3 + Math.floor(random() * (way.points.length - 6))], turn = random() * Math.PI * 2, spot = { x: point.x + Math.cos(turn) * 0.17, y: point.y + Math.sin(turn) * 0.17 };
        if ((gap(spot, centre) < 0.95 || (houses.length > HOUSES - 3 && random() < 0.2)) && clear(spot, { way: 0.12, node: 0.2, sign: 0.3, water: 0.12 }) && houses.every((one) => gap(one, spot) > 0.17)) houses.push({ ...spot, size: between(random, 0.85, 1.15), tone: random() });
    }
    const fields = [];
    for (let t = 0; t < 160 && fields.length < FIELDS; t++) {
        const spot = { x: between(random, 0.3, wide - 0.3), y: between(random, 0.3, high - 0.3) }, across = between(random, 0.2, 0.34), deep = across * between(random, 0.55, 0.8);
        if (forest(spot) < 0.5 && gap(rose, spot) > across + 0.55 && clear(spot, { way: across + 0.05, node: across + 0.12, sign: across + 0.2, tag: across * 0.8, water: across + 0.04 }) && houses.every((one) => gap(one, spot) > across + 0.12) && fields.every((one) => gap(one, spot) > across + one.wide + 0.02)) fields.push({ ...spot, wide: across, high: deep, turn: between(random, -0.5, 0.5), kind: Math.floor(random() * 3) });
    }
    const woods = [];
    for (let t = 0; t < 2600 && woods.length < TREES; t++) {
        const spot = { x: between(random, 0, wide), y: between(random, 0, high) }, deep = forest(spot);
        if (random() > (deep > 0.55 ? 1 : 0.012) || !clear(spot, { way: 0.13, node: 0.2, sign: 0.29, tag: 0.05, water: 0.11 })) continue;
        if (woods.some((one) => gap(one, spot) < 0.125) || houses.some((one) => gap(one, spot) < 0.17) || fields.some((one) => gap(one, spot) < one.wide + 0.08)) continue;
        woods.push({ ...spot, kind: level(spot) + between(random, -0.7, 0.7) > 2.8 ? 'fir' : 'leafy', n: Math.floor(random() * 2), size: between(random, 0.85, 1.15), deep: deep > 0.55 });
    }
    const down = (a, b) => a.y - b.y;
    return { woods: woods.sort(down), fields, houses: houses.sort(down) };
}
