// Towers and churches among the houses of a map piece. The map says nothing of their roofs: the shape tells a tower, the
// symbol for a place of worship tells a church. Pure.
import { cleanRing } from '../skeletonRoof.js';
import { distanceToLine } from '../tiles/ask.js';
import { leanOn } from './leanto.js';
import { inside, middle, signedArea, tidy, wound } from './rings.js';
import { steepleOf } from './steeple.js';

/** A church tower or one of a town wall: tall, slender, as wide as deep. Heights as they are built (raised, see scale.js). */
const TOWER = { height: 12, slender: 1.5, minArea: 9, maxArea: 170, compact: 0.5 };
/** A wide round one has an onion dome, as so often in Bavaria. */
const DOME = { corners: 7, minArea: 60, maxArea: 260 };
/** What stands on a part is a further storey of it from this share of its area on. A ball, a cross or a slim lantern is none. */
const STOREY = 0.4;
/** The hall of a church: its roof is steep and its ridge is at its height. */
const NAVE = { height: 6, minArea: 60 };
/** What is larger or has a courtyard is no church but a block with a chapel in it. */
const LARGEST_M2 = 7000;
/** A church whose height nobody has told, by its area: a chapel is lower than a minster. Larger ones are left alone. */
const UNTOLD = { maxArea: 1200, low: 4, perWidth: 0.35, most: 14 };
/**
 * The tower of many a church is a house of its own on the map, small, square, wall to wall with the hall, and nobody has told its height.
 * square: its share of the circle around it; a square has 0.64, an octagon 0.9. gap: to the wall of the hall. Two of the same size are a pair.
 */
const SQUARE = { minArea: 14, maxArea: 60, square: 0.55, gap: 0.6, hall: 100, same: 0.93, high: (hall) => Math.min(30, hall * 1.5 + 7) };
/** Of the tall parts of a church any that rises so much above its hall is a tower, even a low one. */
const ABOVE_HALL_M = 0.8;
/** Where an aisle leans on a hall its roof ends below that of the hall, which begins at most at this share of its height. */
const EAVES = 0.62;
/** A tower whose middle is as close as this to a hall is its tower. */
const NEAR_M = 14;
/** A large house whose height nobody has told is a church, no monastery or school with a chapel, when it is called so. */
const CALLED = /kirche|basilika|pfarre|münster|\bdom\b|^(st\.?|sankt|hl\.) /i, NOT_CALLED = /kapelle|seminar|haus|gemeinde|stift\b/i;
/** A house further from the symbol than this is not asked whether the symbol lies in it. */
const FAR_M = 250;
/** A tower as close as this to the wall of a church belongs to it. */
const BESIDE_M = 1.5;
/** What rises above the hall of a church is so much taller than all that is tall is pressed down to (scale.js): slender, it hides nobody, and from afar it shows where a village is. */
const LIFTED = 1.8, HIGHEST_M = 40;

const areaOf = (house) => Math.abs(signedArea(house.rings[0]));
const holds = ([ring, ...holes], [x, y]) => inside(x, y, ring) && !holes.some((hole) => inside(x, y, hole));
const topmost = (house, houses, area) => !houses.some((other) => other.height > house.height && inside(...middle(other.rings[0]), house.rings[0]) && areaOf(other) >= area * STOREY);

/** How much of the circle around it an outline fills. */
const roundness = (ring) => { const [x, y] = middle(ring); return Math.abs(signedArea(ring)) / (Math.PI * Math.max(...ring.map((p) => Math.hypot(p[0] - x, p[1] - y))) ** 2); };
const beside = (house, [ring], gap) => distanceToLine(...middle(house.rings[0]), [...ring, ring[0]]) <= Math.sqrt(areaOf(house)) / 2 + gap;

/** Raises the small square houses at the parts of a church that can only be its towers. Their roof is a guess (`guessed`), an octagon has a dome. */
function raiseTowers(hall, parts, near, unknown) {
    const small = near.filter((house) => house !== hall && house.height === unknown && !house.base && house.rings.length === 1 && areaOf(house) >= SQUARE.minArea && areaOf(house) <= SQUARE.maxArea
        && roundness(house.rings[0]) >= SQUARE.square && parts.some((part) => part !== house && areaOf(part) >= SQUARE.hall && (beside(house, part.rings, SQUARE.gap) || inside(...middle(house.rings[0]), part.rings[0]))));
    const largest = Math.max(...small.map(areaOf)), towers = small.filter((house) => areaOf(house) >= largest * SQUARE.same);
    if (towers.length > 2) return;
    for (const tower of towers) {
        const round = cleanRing(tower.rings[0]).length >= DOME.corners;
        Object.assign(tower, { height: SQUARE.high(hall.height), top: round ? 'dome' : 'spire', guessed: !round });
    }
}

/** Among the parts of a church a tower may be lower than one that stands alone. */
function crownLow(hall, parts, houses) {
    for (const house of parts) {
        const [ring] = house.rings, area = areaOf(house);
        if (house.top || house === hall || house.rings.length > 1 || house.height < hall.height + ABOVE_HALL_M || area < TOWER.minArea || area > TOWER.maxArea || house.height < Math.sqrt(area) || roundness(ring) < TOWER.compact) continue;
        if (topmost(house, houses, area)) house.top = cleanRing(ring).length >= DOME.corners && area >= DOME.minArea ? 'dome' : 'spire';
    }
}

/** Gives the topmost part of every tower its `top`: 'spire' or 'dome'. */
export function crownTowers(houses) {
    for (const house of houses) {
        if (house.height < TOWER.height || house.rings.length > 1) continue;
        const [ring] = house.rings, area = areaOf(house);
        const dome = cleanRing(ring).length >= DOME.corners && area >= DOME.minArea;
        if (area < TOWER.minArea || area > (dome ? DOME : TOWER).maxArea || house.height < TOWER.slender * Math.sqrt(area) || roundness(ring) < TOWER.compact) continue;
        if (topmost(house, houses, area)) house.top = dome ? 'dome' : 'spire';
    }
}

/** The towers of the churches among the houses rise farther above their halls, storey by storey; a turret on a ridge stays small. */
export function liftTowers(houses) {
    const halls = new Map();
    for (const { church, top, height } of houses) if (church && top === 'nave') halls.set(String(church), Math.max(height, halls.get(String(church)) ?? 0));
    for (const house of houses) {
        const hall = halls.get(String(house.church)), turret = house.guessed && house.base > 0;
        if (!hall || turret) continue;
        const lifted = (height) => (height > hall ? Math.min(Math.max(height, HIGHEST_M), hall + (height - hall) * LIFTED) : height);
        [house.height, house.base] = [house.height, house.base].map(lifted);
    }
}

/**
 * The one outline around parts that lie side by side: the edges two of them share fall away. Neighbours have the same
 * corners on the map. -> a ring, or null where they do not make one whole
 */
function around(parts) {
    const edges = new Map();
    for (const { rings: [ring] } of parts) {
        const points = wound(tidy(ring), true);
        points.forEach((a, i) => {
            const b = points[(i + 1) % points.length];
            if (!edges.delete(`${b} ${a}`)) edges.set(`${a} ${b}`, [a, b]);
        });
    }
    const next = new Map([...edges.values()].map(([a, b]) => [String(a), b])), [start] = next.values(), ring = [];
    for (let p = start; p && ring.length < next.size; p = next.get(String(p))) ring.push(p);
    // all of it in one round, and back at its start
    return ring.length >= 3 && next.size === edges.size && new Set(ring.map(String)).size === edges.size ? ring : null;
}

/** Parts whose heights differ by less are equally high. */
const LEVEL_M = 0.3;
const level = (a, b) => Math.abs(a.height - b.height) < LEVEL_M && Math.abs(a.base - b.base) < LEVEL_M;

/** Many a choir is drawn in slices like a cake: parts of the same height that share an edge become one. The others are `gone`. */
function join(parts) {
    const edges = ({ rings: [ring] }) => tidy(ring).map((a, i, all) => [a, all[(i + 1) % all.length]].map((p) => p.join()).sort().join(' '));
    const left = parts.filter((part) => !part.top && part.rings.length === 1).map((part) => ({ part, edges: edges(part) }));
    while (left.length) {
        const group = [left.pop()], shared = new Set(group[0].edges);
        for (let i = left.length - 1; i >= 0; i--) {
            const { part, edges } = left[i];
            if (!level(part, group[0].part) || !edges.some((edge) => shared.has(edge))) continue;
            group.push(...left.splice(i, 1));
            for (const edge of edges) shared.add(edge);
            i = left.length;
        }
        const ring = group.length > 1 && around(group.map((one) => one.part));
        if (!ring) continue;
        const [{ part: whole }, ...others] = group;
        for (const { part } of others) part.gone = true;
        whole.rings = [ring];
        if (!whole.base) whole.stand = middle(ring);
    }
}

/**
 * Gives every part of a church its `church`, the place [x, y] of its symbol, its halls the `top` 'nave', aisles and porches the `top` 'lean' and the wall they `lean` on (leanto.js), the hall then the height of its `eaves`, and a height to towers that have none. After crownTowers, and
 * when every part stands on what is under it. -> the towers of churches the map shows none of: [{ hall, tower: a house of its own }]
 * outlines: the rings of buildings that are drawn in parts; unknown: the height of a house nobody has told the height of.
 */
export function markChurches(houses, things, outlines, unknown) {
    const symbols = things.filter((thing) => thing.layer === 'poi' && thing.class === 'place_of_worship' && thing.props.subclass === 'christian').flatMap(({ parts, props: { name = '' } }) => parts.map((at) => [at, CALLED.test(name) && !NOT_CALLED.test(name)]));
    const halls = new Map(); // hall -> whether its height is told
    for (const [symbol, called] of symbols) {
        const near = houses.filter(({ gone, rings: [[[x, y]]] }) => !gone && Math.hypot(x - symbol[0], y - symbol[1]) < FAR_M);
        const church = (rings) => rings.length === 1 && Math.abs(signedArea(rings[0])) <= LARGEST_M2 && holds(rings, symbol);
        const whole = outlines.filter(church), parts = [], untold = new Set();
        for (const house of near) {
            const own = church(house.rings), area = areaOf(house);
            if (!own && !whole.some((rings) => holds(rings, middle(house.rings[0])))) continue;
            if (house.height === unknown && own) {
                if (area > UNTOLD.maxArea && !called) continue;
                untold.add(house);
                house.height = Math.min(UNTOLD.most, UNTOLD.low + UNTOLD.perWidth * Math.sqrt(area));
            }
            parts.push(house);
        }
        const atWall = () => near.filter((house) => house.top && !parts.includes(house) && parts.some(({ rings }) => beside(house, rings, BESIDE_M)));
        const hall = parts.reduce((a, b) => (a && areaOf(a) >= areaOf(b) ? a : b), null);
        if (hall && areaOf(hall) >= SQUARE.hall && hall.height >= NAVE.height && !parts.some((part) => part.top) && !atWall().length) raiseTowers(hall, parts, near, unknown);
        if (hall && hall.height >= NAVE.height) crownLow(hall, parts, houses);
        const towers = atWall();
        join(parts);
        for (const house of [...parts, ...towers]) {
            house.church = symbol;
            const area = areaOf(house);
            if (!house.top && house.rings.length === 1 && house.height >= NAVE.height && area >= NAVE.minArea && topmost(house, near, area)) house.top = 'nave';
        }
        const standing = parts.filter((part) => !part.gone && part.top !== 'spire' && part.top !== 'dome');
        const leaning = standing.filter((part) => part !== hall && (part.lean = leanOn(part, standing)));
        for (const part of leaning) part.top = 'lean';
        for (const part of leaning) {
            const { on } = part.lean;
            if (on.top !== 'nave') continue;
            part.height = Math.min(part.height, on.base + (on.height - on.base) * EAVES);
            on.eaves = Math.max(on.eaves ?? 0, part.height);
        }
        if (hall?.top === 'nave' && !halls.has(hall)) halls.set(hall, !untold.has(hall));
    }
    const towers = houses.filter((house) => house.top === 'spire' || house.top === 'dome'), added = [];
    for (const [hall, told] of halls) {
        const [ring] = hall.rings;
        if (towers.some((tower) => { const at = middle(tower.rings[0]); return inside(...at, ring) || distanceToLine(...at, [...ring, ring[0]]) < NEAR_M; })) continue;
        const steeple = steepleOf(hall, told);
        if (steeple) added.push({ hall, tower: { rings: [steeple.ring], height: steeple.height, base: steeple.base, colour: hall.colour, stand: hall.stand, church: hall.church, top: 'spire', guessed: true } });
    }
    return added;
}
