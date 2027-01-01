// The field as the child lays it out: beds of any size, anywhere, at any angle, on a field measured in metres. Pure. What grows in them stays in crops.js, by the id of the bed.
// A plot: { id, x, z: its middle, metres from the middle of the field (x to the right, z towards the child), wide, deep: metres, turn: degrees }

export const FIELD = { wide: 16, deep: 12 };
/** Half a metre and fifteen degrees: the finger feels it as a soft catch, nothing of it is drawn. */
export const STEP = 0.5, TURN = 15;
export const LEAST = 1, MOST = { wide: 6, deep: 4 }, MOST_PLOTS = 12;
const AIR = 0.25; // metres between two beds, so that a dragon finds a place for its feet

const near = (value, step) => Math.round(value / step) * step;
const within = (value, least, most) => Math.max(least, Math.min(most, value));
/** Half a turn is the same bed again. -> -75 .. 90 */
const turned = (turn) => { const one = ((near(turn, TURN) % 180) + 180) % 180; return one > 90 ? one - 180 : one; };

/** Its four corners. more: so much larger on every side */
export function cornersOf({ x, z, wide, deep, turn }, more = 0) {
    const angle = (turn * Math.PI) / 180, [cos, sin] = [Math.cos(angle), Math.sin(angle)], [a, b] = [wide / 2 + more, deep / 2 + more];
    return [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [x + u * cos - v * sin, z + u * sin + v * cos]);
}

/** Whether two beds lie too close: some line between them keeps them apart, or they touch. */
export function touch(one, other) {
    const shapes = [cornersOf(one, AIR / 2), cornersOf(other, AIR / 2)];
    return [one.turn, one.turn + 90, other.turn, other.turn + 90].every((turn) => {
        const angle = (turn * Math.PI) / 180, along = shapes.map((corners) => corners.map(([x, z]) => x * Math.cos(angle) + z * Math.sin(angle)));
        return Math.max(...along[0]) > Math.min(...along[1]) + 1e-9 && Math.max(...along[1]) > Math.min(...along[0]) + 1e-9;
    });
}

const inField = (plot) => cornersOf(plot).every(([x, z]) => Math.abs(x) <= FIELD.wide / 2 + 1e-9 && Math.abs(z) <= FIELD.deep / 2 + 1e-9);
/** Whether it may lie there; the bed with the same id is the one that is moved. */
export const fits = (plots, plot) => inField(plot) && plots.every((other) => other.id === plot.id || !touch(plot, other));

/** A plot on the soft grid, of a size that is allowed. */
export const caught = ({ id, x, z, wide, deep, turn = 0 }) => ({
    id, x: near(x, STEP / 2), z: near(z, STEP / 2), wide: within(near(wide, STEP), LEAST, MOST.wide), deep: within(near(deep, STEP), LEAST, MOST.deep), turn: turned(turn),
});

/** What the finger has drawn from one corner to the other. */
export function drawn(id, [ax, az], [bx, bz]) {
    const size = { wide: within(near(Math.abs(bx - ax), STEP), LEAST, MOST.wide), deep: within(near(Math.abs(bz - az), STEP), LEAST, MOST.deep) };
    return { id, x: near(ax, STEP) + (Math.sign(bx - ax) || 1) * size.wide / 2, z: near(az, STEP) + (Math.sign(bz - az) || 1) * size.deep / 2, ...size, turn: 0 };
}

/** The nearest place where it fits, looked for in rings round where it was put; null: the field is full. */
export function placed(plots, plot) {
    const at = caught(plot);
    for (let far = 0; far <= FIELD.wide; far += STEP / 2) {
        const many = far ? Math.ceil((2 * Math.PI * far) / STEP) : 1;
        const ring = Array.from({ length: many }, (_, i) => caught({ ...at, x: at.x + far * Math.cos((i / many) * 2 * Math.PI), z: at.z + far * Math.sin((i / many) * 2 * Math.PI) }));
        const free = ring.filter((one) => fits(plots, one)).sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z))[0];
        if (free) return free;
    }
    return null;
}

/** Where the six beds of a farm lie that was never laid out: about where they have always been. */
export const FIRST = [
    { id: 'a', x: -4, z: -0.5, wide: 2.5, deep: 1.5, turn: 0 }, { id: 'b', x: 0, z: -0.75, wide: 3, deep: 1.5, turn: 0 }, { id: 'c', x: -3.5, z: 3, wide: 3, deep: 1.5, turn: 0 },
    { id: 'd', x: 0.25, z: 3, wide: 2, deep: 2, turn: 0 }, { id: 'e', x: 4, z: -0.5, wide: 2.5, deep: 2, turn: -15 }, { id: 'f', x: 4, z: 3, wide: 3, deep: 1.5, turn: 15 },
];
const IDS = Array.from({ length: MOST_PLOTS }, (_, i) => String.fromCharCode(97 + i)); // a .. l
/** An id nobody has, or null: there are as many beds as there may be. */
export const freeId = (plots) => IDS.find((id) => !plots.some((one) => one.id === id)) ?? null;

/** What is stored, without everything that is broken or lies on something else; nothing stored: the six first ones. */
export function validPlots(value) {
    if (!Array.isArray(value)) return FIRST.map((one) => ({ ...one }));
    return value.reduce((plots, one) => {
        if (!IDS.includes(one?.id) || plots.some(({ id }) => id === one.id) || ![one.x, one.z, one.wide, one.deep, one.turn].every(Number.isFinite)) return plots;
        const plot = caught(one);
        return fits(plots, plot) ? [...plots, plot] : plots;
    }, []);
}

export const areaOf = ({ wide, deep }) => wide * deep;
export const roundOf = ({ wide, deep }) => 2 * (wide + deep);
