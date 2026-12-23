// The things of one piece (decode.js) as a few long rows of numbers. The worker hands these over without copying them; as thousands of
// little lists they would hold up the page. There a thing gets its shape when somebody asks for it. Pure.

/** So many lists lie inside each other in the parts of a thing: rings of points, lines of points, points. */
const DEPTH = { area: 3, line: 2, point: 1 };
/** Of each thing: the numbers of its layer, class and kind in `names`, of its properties in `props`, and where its shape begins in `counts` and in `points`. */
const HEAD = 6;

/** things: what decodeTile() gives. -> { names, props, heads, boxes, counts, points }, the last four are arrays of numbers. */
export function pack(things) {
    const names = [], props = [], counts = [], points = [];
    const numberIn = (list) => { const known = new Map(); return (one) => known.get(one) ?? (known.set(one, list.length), list.push(one) - 1); };
    const nameOf = numberIn(names), propsOf = numberIn(props); // the houses of one feature share their properties
    const heads = new Uint32Array(things.length * HEAD), boxes = new Float64Array(things.length * 4);
    const put = (list, depth) => {
        counts.push(list.length);
        for (const one of list) if (depth > 1) put(one, depth - 1); else points.push(one[0], one[1]);
    };
    things.forEach((thing, i) => {
        heads.set([nameOf(thing.layer), nameOf(thing.class), nameOf(thing.kind), propsOf(thing.props), counts.length, points.length], i * HEAD);
        boxes.set(thing.box, i * 4);
        put(thing.parts, DEPTH[thing.kind]);
    });
    return { names, props, heads, boxes, counts: Uint32Array.from(counts), points: Float64Array.from(points) };
}

class Thing {
    #from;
    #count;
    #point;
    #parts = null;

    constructor(from, i) {
        const { names, props, heads, boxes } = from, head = i * HEAD, box = i * 4;
        this.layer = names[heads[head]];
        this.class = names[heads[head + 1]];
        this.kind = names[heads[head + 2]];
        this.props = props[heads[head + 3]];
        this.box = [boxes[box], boxes[box + 1], boxes[box + 2], boxes[box + 3]];
        this.#from = from;
        this.#count = heads[head + 4];
        this.#point = heads[head + 5];
    }

    get parts() {
        if (this.#parts) return this.#parts;
        const { counts, points } = this.#from;
        let count = this.#count, point = this.#point;
        const take = (depth) => {
            const list = new Array(counts[count++]);
            for (let i = 0; i < list.length; i++) list[i] = depth > 1 ? take(depth - 1) : [points[point++], points[point++]];
            return list;
        };
        return (this.#parts = take(DEPTH[this.kind]));
    }
}

/** -> the things again, in the same order */
export const unpack = (packed) => Array.from({ length: packed.heads.length / HEAD }, (_, i) => new Thing(packed, i));

/** What a worker hands over with a piece instead of copying it. */
export const buffersOf = ({ heads, boxes, counts, points }) => [heads, boxes, counts, points].map((row) => row.buffer);
