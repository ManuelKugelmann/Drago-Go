// A dragon that flies away, stretched out: it is seen from behind and a little from above. The painting from behind shows it
// upright; here its places are moved so that it lies in the air: the trunk gets short, as one looks along it, the rump
// narrow, the hind legs lie back along the tail, the tail trails towards the viewer and the wings reach wide. Pure.
// Places as in views.js: x from the middle, y up from the feet, shares of its height.
const MIDDLE = 0.4;                      // this height stays where it is
const HIP = 0.12, NECK = 0.68;           // between them lies the trunk
const TRUNK = 0.52, HEAD = 0.9; // what is left of their length
const RUMP = { at: 0.2, reach: 0.2, wide: 0.7 }; // how wide the rump still is
const FOOT = { out: 0.15, wide: 0.45, from: 0.2 }; // the feet point backwards: narrow, soles up
// How a dragon holds its hind legs in the air, along the tail. to: how far from the middle the feet are, long: how long its left and its right leg are then
const TUCKS = [{ to: 0.06, long: [1.5, 1.5] }, { to: 0.085, long: [1.4, 1.4] }, { to: 0.07, long: [0.95, 1.55] }, { to: 0.07, long: [1.55, 0.95] }];
const WING = { root: 0.5, wide: 1.12, tall: 1.06, under: 0.75 }; // under: the same for what hangs below its root
const TAIL = { from: 0.36, long: 1.12, wide: 1.35 };
// Below the rump the painting shows nothing between the tail and the legs: there the tail is cut free (data/dragonTails.js says where).
const CUT = { top: 0.07, feet: -0.014, tip: [-0.13, 0.1] }; // below the feet its tip may be wide
const CELLS = 28, EDGE = [-0.65, 0.65], ENDS = [-0.157, 1.157]; // the net over the whole picture

const ramp = (value, from, to) => { const t = Math.min(1, Math.max(0, (value - from) / (to - from))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

// How high a place of the trunk, the head and the legs lies then.
const along = (y, legs) => (y > NECK ? along(NECK) + (y - NECK) * HEAD : y < HIP ? along(HIP) + (y - HIP) * legs : MIDDLE + (y - MIDDLE) * TRUNK);

/** How much a place of the tail goes its own way: at its root not at all. */
export const trails = (y) => 1 - ramp(y, CUT.top, TAIL.from);

/** Which way of holding its legs a dragon has for good. chance: 0..1 */
export const tuckOf = (chance) => TUCKS[Math.floor(chance * TUCKS.length)];

/** level: 0 upright as painted .. 1 stretched out. part: 'tail' or 'head' for what goes with one of them alone. tuck: of tuckOf. -> how far the place goes: [right, up] */
export function levelled([x, y], level, part, tuck = TUCKS[0]) {
    if (!level) return [0, 0];
    const away = Math.abs(x), pulled = part === 'tail' ? trails(y) : 0;
    const wing = part === 'head' ? 0 : ramp(away, 0.12, 0.26) * ramp(y, 0.28, 0.46);
    const slim = 1 - (1 - RUMP.wide) * Math.exp(-(((y - RUMP.at) / RUMP.reach) ** 2));
    const foot = away * slim + (1 - ramp(y, 0, FOOT.from)) * (tuck.to + (away - FOOT.out) * FOOT.wide - away * slim) * ramp(away, 0, 0.05);
    const out = mix(mix(foot, away * WING.wide, wing), away * TAIL.wide, pulled);
    const high = mix(along(y, mix(...tuck.long, ramp(x, -0.05, 0.05))), along(WING.root) + (y - WING.root) * (y < WING.root ? WING.under : WING.tall), wing);
    return [level * Math.sign(x) * (out - away), level * (mix(high, along(TAIL.from) + (y - TAIL.from) * TAIL.long, pulled) - y)];
}

const lines = ([from, to], own) => [...Array.from({ length: CELLS + 1 }, (_, i) => from + ((to - from) * i) / CELLS).filter((at) => own.every((each) => Math.abs(each - at) > 0.008)), ...own].sort((a, b) => a - b);

// Only the places these triangles use.
function net(part, places, triangles) {
    const used = [...new Set(triangles)], now = new Map(used.map((old, i) => [old, i]));
    return { part, places: used.map((i) => places[i]), triangles: triangles.map((i) => now.get(i)) };
}

/** The picture in two nets: the tail, and behind it the whole dragon, but for what hangs below its rump. tail: of TAILS, hat: its lower edge and how far it reaches to the side, if it wears one -> [{ part, places, triangles }] */
export function levelNets([left, right, lean], hat) {
    const xs = lines(EDGE, [CUT.tip[0], left, right, CUT.tip[1], ...(hat ? [-hat[1], hat[1]] : [])]), ys = lines(ENDS, [CUT.top, CUT.feet, TAIL.from, ...(hat ? [hat[0]] : [])]);
    const places = ys.flatMap((y) => xs.map((x) => [x + lean * Math.min(TAIL.from, Math.max(0, y)), y])), rest = [], tail = [], head = [];
    for (let r = 0; r + 1 < ys.length; r++) for (let c = 0; c + 1 < xs.length; c++) {
        const x = (xs[c] + xs[c + 1]) / 2, y = (ys[r] + ys[r + 1]) / 2, i = r * xs.length + c, up = i + xs.length;
        const both = [i, i + 1, up, i + 1, up + 1, up], hangs = y < CUT.feet ? x > CUT.tip[0] && x < CUT.tip[1] : y < TAIL.from && x > left && x < right;
        if (hangs) tail.push(...both);
        if (!hangs || y > CUT.top) (hat && y > hat[0] && Math.abs(x) < hat[1] ? head : rest).push(...both);
    }
    return [net(undefined, places, rest), net('tail', places, tail), ...(hat ? [net('head', places, head)] : [])];
}
